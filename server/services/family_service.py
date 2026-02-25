import asyncpg

from ..auth import hash_password, verify_password


async def create_family(
    conn: asyncpg.Connection,
    handle: str,
    display_name: str,
    password: str,
    adult_name: str,
) -> dict:
    """Create a family with the first adult profile. Returns family dict + profile dict."""
    pw_hash = hash_password(password)

    async with conn.transaction():
        family = await conn.fetchrow(
            """INSERT INTO families (handle, display_name, password_hash)
               VALUES ($1, $2, $3)
               RETURNING id, handle, display_name, created_at""",
            handle, display_name, pw_hash,
        )

        profile = await conn.fetchrow(
            """INSERT INTO users (name, type, family_id)
               VALUES ($1, 'ADULT', $2)
               RETURNING id, name, type, created_at""",
            adult_name, family["id"],
        )

    return {"family": dict(family), "profile": dict(profile)}


async def authenticate(
    conn: asyncpg.Connection,
    handle: str,
    password: str,
) -> dict | None:
    """Validate credentials. Returns family dict or None."""
    row = await conn.fetchrow(
        "SELECT id, handle, display_name, password_hash FROM families WHERE handle = $1",
        handle,
    )
    if not row:
        return None
    if not verify_password(password, row["password_hash"]):
        return None
    return {"id": row["id"], "handle": row["handle"], "display_name": row["display_name"]}
