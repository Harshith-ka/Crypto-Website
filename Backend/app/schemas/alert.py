from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AlertCreate(BaseModel):
    symbol: str
    alert_type: str  # "price_above", "price_below", "price_change", "rsi_overbought", "rsi_oversold", "volume_spike"
    target_price: Optional[float] = None
    price_change_percent: Optional[float] = None
    rsi_threshold: Optional[float] = None
    volume_multiplier: Optional[float] = None
    message: Optional[str] = None
    is_recurring: bool = False
    expires_at: Optional[datetime] = None


class AlertUpdate(BaseModel):
    status: Optional[str] = None
    is_recurring: Optional[bool] = None


class AlertResponse(BaseModel):
    id: int
    symbol: str
    alert_type: str
    status: str
    target_price: Optional[float]
    price_change_percent: Optional[float]
    rsi_threshold: Optional[float]
    volume_multiplier: Optional[float]
    message: Optional[str]
    is_recurring: bool
    created_at: datetime
    triggered_at: Optional[datetime]
    expires_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime
    read_at: Optional[datetime]
    
    class Config:
        from_attributes = True
