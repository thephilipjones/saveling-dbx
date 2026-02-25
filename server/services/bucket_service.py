from uuid import UUID

import asyncpg

DEFAULT_BUCKETS = [
    {"name": "Spend", "icon_id": "shopping-cart"},
    {"name": "Save", "icon_id": "piggy-bank"},
    {"name": "Give", "icon_id": "hand-heart"},
]


async def verify_user_in_family(
    conn: asyncpg.Connection, user_id: str, family_id: str
) -> bool:
    row = await conn.fetchrow(
        """SELECT 1 FROM users
           WHERE id = $1 AND family_id = $2 AND deleted_at IS NULL""",
        UUID(user_id), UUID(family_id),
    )
    return row is not None


async def create_default_buckets(conn: asyncpg.Connection, user_id: str) -> list[dict]:
    """Create the default Spend/Save/Give buckets for a new child."""
    buckets = []
    for b in DEFAULT_BUCKETS:
        bucket = await create_bucket(conn, user_id, b["name"], b["icon_id"])
        buckets.append(bucket)
    return buckets


async def list_buckets_for_user(conn: asyncpg.Connection, user_id: str) -> list[dict]:
    """List all buckets for a user with calculated balances."""
    rows = await conn.fetch(
        """SELECT b.id, b.name, b.icon_id, b.created_at,
                  COALESCE(SUM(CASE WHEN t.type = 'DEPOSIT' THEN t.amount
                                    WHEN t.type = 'WITHDRAWAL' THEN -t.amount
                                    ELSE 0 END), 0) AS balance
           FROM buckets b
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           LEFT JOIN transactions t ON t.bucket_id = b.id
           WHERE bm.user_id = $1
           GROUP BY b.id, b.name, b.icon_id, b.created_at
           ORDER BY b.created_at""",
        UUID(user_id),
    )
    return [dict(r) for r in rows]


async def create_bucket(
    conn: asyncpg.Connection, user_id: str, name: str, icon_id: str = "piggy-bank"
) -> dict:
    bucket = await conn.fetchrow(
        """INSERT INTO buckets (name, icon_id)
           VALUES ($1, $2)
           RETURNING id, name, icon_id, created_at""",
        name, icon_id,
    )
    await conn.execute(
        "INSERT INTO bucket_memberships (user_id, bucket_id) VALUES ($1, $2)",
        UUID(user_id), bucket["id"],
    )
    return {**dict(bucket), "balance": 0}


async def update_bucket(
    conn: asyncpg.Connection, bucket_id: str, family_id: str,
    name: str | None = None, icon_id: str | None = None,
) -> dict | None:
    """Update bucket if it belongs to a member of the given family."""
    existing = await conn.fetchrow(
        """SELECT b.id FROM buckets b
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           JOIN users u ON u.id = bm.user_id
           WHERE b.id = $1 AND u.family_id = $2 AND u.deleted_at IS NULL""",
        UUID(bucket_id), UUID(family_id),
    )
    if not existing:
        return None

    updates, params = [], []
    idx = 1
    if name is not None:
        idx += 1
        updates.append(f"name = ${idx}")
        params.append(name)
    if icon_id is not None:
        idx += 1
        updates.append(f"icon_id = ${idx}")
        params.append(icon_id)
    if not updates:
        return None

    updates.append("updated_at = now()")
    query = f"UPDATE buckets SET {', '.join(updates)} WHERE id = $1 RETURNING id, name, icon_id, created_at"
    row = await conn.fetchrow(query, UUID(bucket_id), *params)
    return dict(row) if row else None


async def delete_bucket(conn: asyncpg.Connection, bucket_id: str, family_id: str) -> bool:
    """Delete bucket if it belongs to a member of the given family and has zero balance."""
    balance = await conn.fetchval(
        """SELECT COALESCE(SUM(CASE WHEN t.type = 'DEPOSIT' THEN t.amount
                                    WHEN t.type = 'WITHDRAWAL' THEN -t.amount
                                    ELSE 0 END), 0)
           FROM transactions t
           JOIN buckets b ON b.id = t.bucket_id
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           JOIN users u ON u.id = bm.user_id
           WHERE b.id = $1 AND u.family_id = $2 AND u.deleted_at IS NULL""",
        UUID(bucket_id), UUID(family_id),
    )
    if balance != 0:
        return False

    result = await conn.execute(
        """DELETE FROM buckets WHERE id = $1
           AND id IN (SELECT bm.bucket_id FROM bucket_memberships bm
                      JOIN users u ON u.id = bm.user_id
                      WHERE u.family_id = $2 AND u.deleted_at IS NULL)""",
        UUID(bucket_id), UUID(family_id),
    )
    return result == "DELETE 1"


async def get_bucket_balance(conn: asyncpg.Connection, bucket_id: str) -> int:
    return await conn.fetchval(
        """SELECT COALESCE(SUM(CASE WHEN type = 'DEPOSIT' THEN amount
                                    WHEN type = 'WITHDRAWAL' THEN -amount
                                    ELSE 0 END), 0)
           FROM transactions WHERE bucket_id = $1""",
        UUID(bucket_id),
    )
