from fastapi import APIRouter, HTTPException, status

from ..auth import create_token
from ..db import db
from ..models import AuthResponse, LoginRequest, RegisterRequest
from ..services.family_service import authenticate, create_family

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(req: RegisterRequest):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        existing = await conn.fetchval(
            "SELECT id FROM families WHERE handle = $1", req.handle
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Family handle already taken",
            )

        result = await create_family(
            conn, req.handle, req.display_name, req.password, req.adult_name
        )
        token = create_token(str(result["family"]["id"]))
        return AuthResponse(
            token=token,
            family_id=str(result["family"]["id"]),
            family_display_name=result["family"]["display_name"],
        )


@router.post("/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        family = await authenticate(conn, req.handle, req.password)
        if not family:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid handle or password",
            )
        token = create_token(str(family["id"]))
        return AuthResponse(
            token=token,
            family_id=str(family["id"]),
            family_display_name=family["display_name"],
        )
