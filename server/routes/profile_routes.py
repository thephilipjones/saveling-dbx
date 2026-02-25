from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_family
from ..db import db
from ..models import CreateProfileRequest, ProfileResponse, UpdateProfileRequest
from ..services.profile_service import (
    create_profile,
    delete_profile,
    get_profile,
    list_profiles,
    update_profile,
)

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("", response_model=list[ProfileResponse])
async def get_profiles(family_id: str = Depends(get_current_family)):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        return await list_profiles(conn, family_id)


@router.post("", response_model=ProfileResponse, status_code=status.HTTP_201_CREATED)
async def add_profile(
    req: CreateProfileRequest, family_id: str = Depends(get_current_family)
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        return await create_profile(conn, family_id, req.name, req.type.value)


@router.put("/{profile_id}", response_model=ProfileResponse)
async def edit_profile(
    profile_id: str,
    req: UpdateProfileRequest,
    family_id: str = Depends(get_current_family),
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        result = await update_profile(conn, profile_id, family_id, req.name)
        if not result:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
        return result


@router.delete("/{profile_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_profile(
    profile_id: str, family_id: str = Depends(get_current_family)
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        deleted = await delete_profile(conn, profile_id, family_id)
        if not deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
