from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class UserType(str, Enum):
    ADULT = "ADULT"
    CHILD = "CHILD"


class TransactionType(str, Enum):
    DEPOSIT = "DEPOSIT"
    WITHDRAWAL = "WITHDRAWAL"


# --- Auth ---

class RegisterRequest(BaseModel):
    handle: str = Field(min_length=3, max_length=30, pattern=r"^[a-z0-9-]+$")
    display_name: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=4, max_length=128)
    adult_name: str = Field(min_length=1, max_length=100)


class LoginRequest(BaseModel):
    handle: str
    password: str


class AuthResponse(BaseModel):
    token: str
    family_id: str
    family_display_name: str


# --- Profiles ---

class CreateProfileRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    type: UserType


class UpdateProfileRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)


class ProfileResponse(BaseModel):
    id: UUID
    name: str
    type: UserType
    created_at: datetime


# --- Buckets ---

class CreateBucketRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    icon_id: str = Field(default="piggy-bank", max_length=50)
    user_id: UUID


class UpdateBucketRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    icon_id: Optional[str] = Field(default=None, max_length=50)


class BucketResponse(BaseModel):
    id: UUID
    name: str
    icon_id: str
    balance: int
    created_at: datetime


# --- Transactions ---

class CreateTransactionRequest(BaseModel):
    bucket_id: UUID
    type: TransactionType
    amount: int = Field(gt=0, description="Amount in cents")
    date: datetime
    note: Optional[str] = Field(default=None, max_length=500)


class TransactionResponse(BaseModel):
    id: UUID
    bucket_id: UUID
    type: TransactionType
    amount: int
    date: datetime
    note: Optional[str]
    created_at: datetime


# --- Dashboard ---

class BucketSummary(BaseModel):
    id: UUID
    name: str
    icon_id: str
    balance: int


class ChildSummary(BaseModel):
    id: UUID
    name: str
    buckets: list[BucketSummary]
    total_balance: int


class RecentTransactionResponse(BaseModel):
    id: UUID
    bucket_id: UUID
    type: TransactionType
    amount: int
    date: datetime
    note: Optional[str]
    created_at: datetime
    bucket_name: str


class DashboardResponse(BaseModel):
    children: list[ChildSummary]
    recent_transactions: list[RecentTransactionResponse]
    family_total: int


class ChildDashboardResponse(BaseModel):
    name: str
    buckets: list[BucketSummary]
    total_balance: int
    recent_transactions: list[RecentTransactionResponse]
