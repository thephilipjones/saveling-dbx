from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_family
from ..db import db
from ..models import ChildDashboardResponse, DashboardResponse
from ..services.dashboard_service import get_adult_dashboard, get_child_dashboard

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
async def adult_dashboard(family_id: str = Depends(get_current_family)):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        return await get_adult_dashboard(conn, family_id)


@router.get("/child/{user_id}", response_model=ChildDashboardResponse)
async def child_dashboard(user_id: str, family_id: str = Depends(get_current_family)):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        result = await get_child_dashboard(conn, user_id, family_id)
        if not result:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Child not found")
        return result
