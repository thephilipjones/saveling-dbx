import pytest

from server.services.profile_service import (
    create_profile,
    delete_profile,
    list_profiles,
    update_profile,
)

FAMILY_ID = "a0000000-0000-0000-0000-000000000001"


@pytest.mark.asyncio
async def test_list_profiles(conn):
    profiles = await list_profiles(conn, FAMILY_ID)
    assert len(profiles) >= 4
    names = [p["name"] for p in profiles]
    assert "Philip" in names
    assert "Max" in names


@pytest.mark.asyncio
async def test_create_adult_profile(conn):
    profile = await create_profile(conn, FAMILY_ID, "Grandma", "ADULT")
    assert profile["name"] == "Grandma"
    assert profile["type"] == "ADULT"


@pytest.mark.asyncio
async def test_create_child_gets_default_buckets(conn):
    from server.services.bucket_service import list_buckets_for_user

    profile = await create_profile(conn, FAMILY_ID, "Junior", "CHILD")
    assert profile["type"] == "CHILD"

    buckets = await list_buckets_for_user(conn, str(profile["id"]))
    assert len(buckets) == 3
    bucket_names = {b["name"] for b in buckets}
    assert bucket_names == {"Spend", "Save", "Give"}


@pytest.mark.asyncio
async def test_update_profile(conn):
    result = await update_profile(conn, "b0000000-0000-0000-0000-000000000001", FAMILY_ID, "Phil")
    assert result is not None
    assert result["name"] == "Phil"


@pytest.mark.asyncio
async def test_delete_profile(conn):
    deleted = await delete_profile(conn, "b0000000-0000-0000-0000-000000000002", FAMILY_ID)
    assert deleted is True

    profiles = await list_profiles(conn, FAMILY_ID)
    names = [p["name"] for p in profiles]
    assert "Rachel" not in names
