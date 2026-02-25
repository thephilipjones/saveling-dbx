import pytest

from server.services.dashboard_service import get_adult_dashboard, get_child_dashboard

FAMILY_ID = "a0000000-0000-0000-0000-000000000001"
MAX_ID = "b0000000-0000-0000-0000-000000000003"


@pytest.mark.asyncio
async def test_adult_dashboard(conn):
    data = await get_adult_dashboard(conn, FAMILY_ID)
    assert len(data["children"]) == 2
    assert data["family_total"] == 5650  # 3150 + 2500

    max_data = next(c for c in data["children"] if c["name"] == "Max")
    assert max_data["total_balance"] == 3150
    assert len(max_data["buckets"]) == 3

    assert len(data["recent_transactions"]) <= 10


@pytest.mark.asyncio
async def test_child_dashboard(conn):
    data = await get_child_dashboard(conn, MAX_ID, FAMILY_ID)
    assert data is not None
    assert data["name"] == "Max"
    assert data["total_balance"] == 3150
    assert len(data["buckets"]) == 3
    assert len(data["recent_transactions"]) > 0


@pytest.mark.asyncio
async def test_child_dashboard_wrong_family(conn):
    data = await get_child_dashboard(conn, MAX_ID, "00000000-0000-0000-0000-000000000099")
    assert data is None
