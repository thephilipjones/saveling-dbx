from datetime import datetime, timezone

import pytest

from server.services.bucket_service import get_bucket_balance
from server.services.transaction_service import (
    create_transaction,
    list_recent_transactions,
    list_transactions_for_user,
)

FAMILY_ID = "a0000000-0000-0000-0000-000000000001"
MAX_ID = "b0000000-0000-0000-0000-000000000003"
SPEND_BUCKET = "c0000000-0000-0000-0000-000000000001"


@pytest.mark.asyncio
async def test_create_deposit(conn):
    txn = await create_transaction(
        conn, FAMILY_ID, SPEND_BUCKET, "DEPOSIT", 500,
        datetime.now(timezone.utc), "Birthday money"
    )
    assert txn["type"] == "DEPOSIT"
    assert txn["amount"] == 500

    balance = await get_bucket_balance(conn, SPEND_BUCKET)
    assert balance == 2150  # 1650 + 500


@pytest.mark.asyncio
async def test_withdrawal_insufficient_balance(conn):
    with pytest.raises(ValueError, match="Insufficient balance"):
        await create_transaction(
            conn, FAMILY_ID, SPEND_BUCKET, "WITHDRAWAL", 999999,
            datetime.now(timezone.utc)
        )


@pytest.mark.asyncio
async def test_create_withdrawal(conn):
    txn = await create_transaction(
        conn, FAMILY_ID, SPEND_BUCKET, "WITHDRAWAL", 100,
        datetime.now(timezone.utc), "Candy"
    )
    assert txn["type"] == "WITHDRAWAL"
    balance = await get_bucket_balance(conn, SPEND_BUCKET)
    assert balance == 1550  # 1650 - 100


@pytest.mark.asyncio
async def test_list_recent_transactions(conn):
    txns = await list_recent_transactions(conn, FAMILY_ID, limit=5)
    assert len(txns) > 0
    assert "child_name" in txns[0]
    assert "bucket_name" in txns[0]


@pytest.mark.asyncio
async def test_list_user_transactions(conn):
    txns = await list_transactions_for_user(conn, MAX_ID, limit=5)
    assert len(txns) > 0
    assert all("bucket_name" in t for t in txns)
