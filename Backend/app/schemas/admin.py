from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class AdminUserCreate(BaseModel):
    user_id: int
    role: str = "admin"
    permissions: Optional[List[str]] = None


class AdminUserResponse(BaseModel):
    id: int
    user_id: int
    role: str
    permissions: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserManagement(BaseModel):
    id: int
    username: str
    email: str
    is_active: bool
    created_at: datetime
    total_trades: int
    total_pnl: float
    
    class Config:
        from_attributes = True


class ActivityLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    action: str
    resource_type: Optional[str]
    resource_id: Optional[int]
    details: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class SystemStats(BaseModel):
    total_users: int
    active_users: int
    total_trades: int
    total_volume: float
    active_strategies: int
    active_competitions: int


class UserSuspend(BaseModel):
    reason: str
    duration_days: Optional[int] = None
