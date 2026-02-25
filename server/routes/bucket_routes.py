from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_family
from ..db import db
from ..models import BucketResponse, CreateBucketRequest, UpdateBucketRequest
from ..services.bucket_service import (
    create_bucket,
    delete_bucket,
    list_buckets_for_user,
    update_bucket,
    verify_user_in_family,
)

router = APIRouter(prefix="/buckets", tags=["buckets"])


@router.get("/{user_id}", response_model=list[BucketResponse])
async def get_buckets(user_id: str, family_id: str = Depends(get_current_family)):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        if not await verify_user_in_family(conn, user_id, family_id):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return await list_buckets_for_user(conn, user_id)


@router.post("", response_model=BucketResponse, status_code=status.HTTP_201_CREATED)
async def add_bucket(
    req: CreateBucketRequest, family_id: str = Depends(get_current_family)
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        if not await verify_user_in_family(conn, str(req.user_id), family_id):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return await create_bucket(conn, str(req.user_id), req.name, req.icon_id)


@router.put("/{bucket_id}", response_model=BucketResponse)
async def edit_bucket(
    bucket_id: str,
    req: UpdateBucketRequest,
    family_id: str = Depends(get_current_family),
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        result = await update_bucket(conn, bucket_id, family_id, req.name, req.icon_id)
        if not result:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bucket not found")
        return result


@router.delete("/{bucket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_bucket(
    bucket_id: str, family_id: str = Depends(get_current_family)
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        deleted = await delete_bucket(conn, bucket_id, family_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete bucket with non-zero balance",
            )
