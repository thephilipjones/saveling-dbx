from datetime import datetime
from uuid import UUID

import asyncpg

from .bucket_service import get_bucket_balance


async def create_transaction(
    conn: asyncpg.Connection,
    family_id: str,
    bucket_id: str,
    txn_type: str,
    amount: int,
    date: datetime,
    note: str | None = None,
) -> dict:
    """Create a transaction after validating ownership and balance."""
    ownership = await conn.fetchrow(
        """SELECT b.id FROM buckets b
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           JOIN users u ON u.id = bm.user_id
           WHERE b.id = $1 AND u.family_id = $2 AND u.deleted_at IS NULL""",
        UUID(bucket_id), UUID(family_id),
    )
    if not ownership:
        raise ValueError("Bucket not found or not accessible")

    if txn_type == "WITHDRAWAL":
        balance = await get_bucket_balance(conn, bucket_id)
        if balance < amount:
            raise ValueError(f"Insufficient balance: {balance} cents available, {amount} cents requested")

    row = await conn.fetchrow(
        """INSERT INTO transactions (type, amount, date, note, bucket_id)
           VALUES ($1::transaction_type, $2, $3, $4, $5)
           RETURNING id, type, amount, date, note, bucket_id, created_at""",
        txn_type, amount, date, note, UUID(bucket_id),
    )
    return dict(row)


async def list_recent_transactions(
    conn: asyncpg.Connection, family_id: str, limit: int = 10
) -> list[dict]:
    """Get the most recent transactions across all family members."""
    rows = await conn.fetch(
        """SELECT t.id, t.type, t.amount, t.date, t.note, t.bucket_id, t.created_at,
                  b.name AS bucket_name, u.name AS child_name, u.id AS child_id
           FROM transactions t
           JOIN buckets b ON b.id = t.bucket_id
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           JOIN users u ON u.id = bm.user_id
           WHERE u.family_id = $1 AND u.deleted_at IS NULL
           ORDER BY t.date DESC, t.created_at DESC
           LIMIT $2""",
        UUID(family_id), limit,
    )
    return [dict(r) for r in rows]


async def list_transactions_for_user(
    conn: asyncpg.Connection, user_id: str, limit: int = 10
) -> list[dict]:
    """Get recent transactions for a specific user's buckets."""
    rows = await conn.fetch(
        """SELECT t.id, t.type, t.amount, t.date, t.note, t.bucket_id, t.created_at,
                  b.name AS bucket_name
           FROM transactions t
           JOIN buckets b ON b.id = t.bucket_id
           JOIN bucket_memberships bm ON bm.bucket_id = b.id
           WHERE bm.user_id = $1
           ORDER BY t.date DESC, t.created_at DESC
           LIMIT $2""",
        UUID(user_id), limit,
    )
    return [dict(r) for r in rows]
