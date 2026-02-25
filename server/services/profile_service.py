from uuid import UUID

import asyncpg

from .bucket_service import create_default_buckets


async def list_profiles(conn: asyncpg.Connection, family_id: str) -> list[dict]:
    rows = await conn.fetch(
        """SELECT id, name, type, created_at
           FROM users
           WHERE family_id = $1 AND deleted_at IS NULL
           ORDER BY created_at""",
        UUID(family_id),
    )
    return [dict(r) for r in rows]


async def get_profile(conn: asyncpg.Connection, profile_id: str, family_id: str) -> dict | None:
    row = await conn.fetchrow(
        """SELECT id, name, type, family_id, created_at
           FROM users
           WHERE id = $1 AND family_id = $2 AND deleted_at IS NULL""",
        UUID(profile_id), UUID(family_id),
    )
    return dict(row) if row else None


async def create_profile(
    conn: asyncpg.Connection, family_id: str, name: str, user_type: str
) -> dict:
    async with conn.transaction():
        row = await conn.fetchrow(
            """INSERT INTO users (name, type, family_id)
               VALUES ($1, $2::user_type, $3)
               RETURNING id, name, type, created_at""",
            name, user_type, UUID(family_id),
        )
        profile = dict(row)

        if user_type == "CHILD":
            await create_default_buckets(conn, str(profile["id"]))

    return profile


async def update_profile(
    conn: asyncpg.Connection, profile_id: str, family_id: str, name: str
) -> dict | None:
    row = await conn.fetchrow(
        """UPDATE users SET name = $1, updated_at = now()
           WHERE id = $2 AND family_id = $3 AND deleted_at IS NULL
           RETURNING id, name, type, created_at""",
        name, UUID(profile_id), UUID(family_id),
    )
    return dict(row) if row else None


async def delete_profile(
    conn: asyncpg.Connection, profile_id: str, family_id: str
) -> bool:
    result = await conn.execute(
        """UPDATE users SET deleted_at = now(), updated_at = now()
           WHERE id = $1 AND family_id = $2 AND deleted_at IS NULL""",
        UUID(profile_id), UUID(family_id),
    )
    return result == "UPDATE 1"
