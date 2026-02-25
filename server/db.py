import os
import asyncio
import asyncpg
from typing import Optional

from .config import get_oauth_token, IS_DATABRICKS_APP


class DatabasePool:
    def __init__(self):
        self._pool: Optional[asyncpg.Pool] = None
        self._refresh_task: Optional[asyncio.Task] = None

    async def get_pool(self) -> asyncpg.Pool:
        if self._pool is None:
            token = get_oauth_token()
            # Deployed app: service principal client ID is the Postgres role.
            # Local dev: fall back to PGUSER (email from .env).
            user = (
                os.environ.get("DATABRICKS_CLIENT_ID")
                or os.environ["PGUSER"]
            )
            self._pool = await asyncpg.create_pool(
                host=os.environ["PGHOST"],
                port=int(os.environ.get("PGPORT", "5432")),
                database=os.environ.get("PGDATABASE", "saveling"),
                user=user,
                password=token,
                ssl="require",
                min_size=2,
                max_size=10,
            )
            if self._refresh_task is None:
                self._refresh_task = asyncio.create_task(self._token_refresh_loop())
        return self._pool

    async def _token_refresh_loop(self):
        while True:
            await asyncio.sleep(45 * 60)
            try:
                await self._refresh_pool()
            except Exception as e:
                print(f"Token refresh failed: {e}")

    async def _refresh_pool(self):
        old_pool = self._pool
        self._pool = None
        await self.get_pool()
        if old_pool is not None:
            await old_pool.close()

    async def close(self):
        if self._refresh_task:
            self._refresh_task.cancel()
            self._refresh_task = None
        if self._pool:
            await self._pool.close()
            self._pool = None


db = DatabasePool()
