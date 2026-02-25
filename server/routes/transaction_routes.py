from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_family
from ..db import db
from ..models import CreateTransactionRequest, TransactionResponse
from ..services.transaction_service import create_transaction

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def add_transaction(
    req: CreateTransactionRequest,
    family_id: str = Depends(get_current_family),
):
    pool = await db.get_pool()
    async with pool.acquire() as conn:
        try:
            return await create_transaction(
                conn,
                family_id,
                str(req.bucket_id),
                req.type.value,
                req.amount,
                req.date,
                req.note,
            )
        except ValueError as e:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
