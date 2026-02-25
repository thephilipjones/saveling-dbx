import uuid

import pytest

from server.auth import create_token, decode_token, hash_password, verify_password
from server.services.family_service import authenticate, create_family


def test_password_hashing():
    hashed = hash_password("test123")
    assert verify_password("test123", hashed)
    assert not verify_password("wrong", hashed)


def test_jwt_roundtrip():
    token = create_token("family-123")
    payload = decode_token(token)
    assert payload["family_id"] == "family-123"


@pytest.mark.asyncio
async def test_create_family_and_login(conn):
    unique_handle = f"test-{uuid.uuid4().hex[:8]}"
    result = await create_family(conn, unique_handle, "Test Family", "pass123", "Admin")
    assert result["family"]["handle"] == unique_handle
    assert result["profile"]["name"] == "Admin"
    assert result["profile"]["type"] == "ADULT"

    family = await authenticate(conn, unique_handle, "pass123")
    assert family is not None
    assert family["display_name"] == "Test Family"

    bad = await authenticate(conn, unique_handle, "wrong")
    assert bad is None


@pytest.mark.asyncio
async def test_login_service(conn):
    """Test login via the service layer (not HTTP) to avoid pool conflicts."""
    family = await authenticate(conn, "smiths", "demo123")
    assert family is not None
    assert family["display_name"] == "The Smiths"

    bad = await authenticate(conn, "smiths", "wrong")
    assert bad is None
