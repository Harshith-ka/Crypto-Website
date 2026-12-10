from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    rank: Optional[int] = 0
    level: Optional[int] = 1
    xp: Optional[int] = 0
    risk_profile: Optional[str] = "moderate"
    total_profit: Optional[float] = 0.0
    total_trades: Optional[int] = 0
    winning_trades: Optional[int] = 0
    created_at: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
