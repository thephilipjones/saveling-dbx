from collections import defaultdict
from uuid import UUID

import asyncpg

from .bucket_service import list_buckets_for_user
from .transaction_service import list_recent_transactions, list_transactions_for_user


async def _list_buckets_for_family_children(
    conn: asyncpg.Connection, family_id: str
) -> dict[str, list[dict]]:
    rows = await conn.fetch(
        """SELECT u.id AS user_id,
                  b.id, b.name, b.icon_id, b.created_at,
                  COALESCE(SUM(CASE WHEN t.type = 'DEPOSIT' THEN t.amount
                                    WHEN t.type = 'WITHDRAWAL' THEN -t.amount
                                    ELSE 0 END), 0) AS balance
           FROM users u
           JOIN bucket_memberships bm ON bm.user_id = u.id
           JOIN buckets b ON b.id = bm.bucket_id
           LEFT JOIN transactions t ON t.bucket_id = b.id
           WHERE u.family_id = $1
             AND u.type = 'CHILD'
             AND u.deleted_at IS NULL
           GROUP BY u.id, b.id, b.name, b.icon_id, b.created_at
           ORDER BY u.created_at, b.created_at""",
        UUID(family_id),
    )
    result: dict[str, list[dict]] = defaultdict(list)
    for row in rows:
        result[str(row["user_id"])].append({
            "id": row["id"], "name": row["name"], "icon_id": row["icon_id"],
            "created_at": row["created_at"], "balance": row["balance"],
        })
    return result


async def get_adult_dashboard(conn: asyncpg.Connection, family_id: str) -> dict:
    """Aggregate dashboard data for an adult: all children, buckets, balances, recent transactions."""
    children_rows = await conn.fetch(
        """SELECT id, name FROM users
           WHERE family_id = $1 AND type = 'CHILD' AND deleted_at IS NULL
           ORDER BY created_at""",
        UUID(family_id),
    )

    buckets_by_child = await _list_buckets_for_family_children(conn, family_id)

    children = []
    family_total = 0
    for child in children_rows:
        buckets = buckets_by_child.get(str(child["id"]), [])
        child_total = sum(b["balance"] for b in buckets)
        family_total += child_total
        children.append({
            "id": child["id"],
            "name": child["name"],
            "buckets": buckets,
            "total_balance": child_total,
        })

    recent = await list_recent_transactions(conn, family_id, limit=10)

    return {
        "children": children,
        "recent_transactions": recent,
        "family_total": family_total,
    }


async def get_child_dashboard(
    conn: asyncpg.Connection, user_id: str, family_id: str
) -> dict | None:
    """Get dashboard data for a specific child."""
    user = await conn.fetchrow(
        """SELECT id, name, type FROM users
           WHERE id = $1 AND family_id = $2 AND type = 'CHILD' AND deleted_at IS NULL""",
        UUID(user_id), UUID(family_id),
    )
    if not user:
        return None

    buckets = await list_buckets_for_user(conn, user_id)
    total = sum(b["balance"] for b in buckets)
    recent = await list_transactions_for_user(conn, user_id, limit=10)

    return {
        "name": user["name"],
        "buckets": buckets,
        "total_balance": total,
        "recent_transactions": recent,
    }
