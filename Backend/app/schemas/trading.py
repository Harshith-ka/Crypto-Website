from pydantic import BaseModel
from typing import Optional


class PlaceOrder(BaseModel):
    symbol: str
    order_type: str  # "market" or "limit"
    side: str  # "buy" or "sell"
    quantity: float
    price: Optional[float] = None  # Required for limit orders
    leverage: float = 1.0
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None
    take_profit: Optional[float] = None
    trailing_stop: Optional[float] = None
    competition_id: Optional[int] = None


class ClosePosition(BaseModel):
    position_id: int
    quantity: Optional[float] = None  # Partial close if specified


class ModifyPosition(BaseModel):
    position_id: int
    stop_loss: Optional[float] = None
    take_profit: Optional[float] = None
    trailing_stop: Optional[float] = None


class TradeResponse(BaseModel):
    id: int
    symbol: str
    order_type: str
    side: str
    entry_price: float
    quantity: float
    leverage: float
    status: str
    
    class Config:
        from_attributes = True


class PositionResponse(BaseModel):
    id: int
    symbol: str
    side: str
    quantity: float
    entry_price: float
    current_price: float
    leverage: float
    margin_used: float
    unrealized_pnl: float
    unrealized_pnl_percent: float
    stop_loss: Optional[float]
    take_profit: Optional[float]
    
    class Config:
        from_attributes = True
