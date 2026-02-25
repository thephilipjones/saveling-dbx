import os

import asyncpg
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from server.config import get_oauth_token


@pytest_asyncio.fixture
async def conn():
    """Fresh connection per test, wrapped in a transaction that rolls back."""
    token = get_oauth_token()
    connection = await asyncpg.connect(
        host=os.environ["PGHOST"],
        port=int(os.environ.get("PGPORT", "5432")),
        database=os.environ.get("PGDATABASE", "saveling"),
        user=os.environ["PGUSER"],
        password=token,
        ssl="require",
    )
    tx = connection.transaction()
    await tx.start()
    try:
        yield connection
    finally:
        await tx.rollback()
        await connection.close()


@pytest_asyncio.fixture
async def client():
    """HTTP test client for the FastAPI app."""
    from app import app

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
