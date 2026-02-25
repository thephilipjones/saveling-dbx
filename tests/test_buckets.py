import pytest

from server.services.bucket_service import (
    create_bucket,
    delete_bucket,
    list_buckets_for_user,
    update_bucket,
)

FAMILY_ID = "a0000000-0000-0000-0000-000000000001"
MAX_ID = "b0000000-0000-0000-0000-000000000003"


@pytest.mark.asyncio
async def test_list_buckets_with_balances(conn):
    buckets = await list_buckets_for_user(conn, MAX_ID)
    assert len(buckets) == 3
    spend = next(b for b in buckets if b["name"] == "Spend")
    assert spend["balance"] == 1650  # 1000 + 1000 - 350 = 1650 cents


@pytest.mark.asyncio
async def test_create_bucket(conn):
    bucket = await create_bucket(conn, MAX_ID, "College Fund", "graduation-cap")
    assert bucket["name"] == "College Fund"
    assert bucket["icon_id"] == "graduation-cap"
    assert bucket["balance"] == 0


@pytest.mark.asyncio
async def test_update_bucket(conn):
    result = await update_bucket(
        conn, "c0000000-0000-0000-0000-000000000001", FAMILY_ID, name="Spending"
    )
    assert result is not None
    assert result["name"] == "Spending"


@pytest.mark.asyncio
async def test_delete_bucket_with_balance_fails(conn):
    deleted = await delete_bucket(conn, "c0000000-0000-0000-0000-000000000001", FAMILY_ID)
    assert deleted is False


@pytest.mark.asyncio
async def test_delete_empty_bucket(conn):
    bucket = await create_bucket(conn, MAX_ID, "Temp")
    deleted = await delete_bucket(conn, str(bucket["id"]), FAMILY_ID)
    assert deleted is True
