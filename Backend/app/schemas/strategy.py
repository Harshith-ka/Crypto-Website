from pydantic import BaseModel
from typing import Optional, Dict, Any, List


class StrategyCreate(BaseModel):
    name: str
    description: Optional[str] = None
    strategy_type: str  # "template" or "custom"
    template_id: Optional[str] = None  # If using template
    code: str
    parameters: Optional[Dict[str, Any]] = None


class StrategyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    code: Optional[str] = None
    parameters: Optional[Dict[str, Any]] = None
    is_active: Optional[bool] = None


class StrategyResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    strategy_type: str
    code: str
    parameters: Optional[Dict[str, Any]]
    is_active: bool
    total_trades: int
    winning_trades: int
    total_pnl: float
    win_rate: Optional[float]
    created_at: str
    
    class Config:
        from_attributes = True


class BacktestRequest(BaseModel):
    strategy_id: Optional[int] = None
    code: Optional[str] = None  # For testing code before saving
    symbol: str
    start_date: str
    end_date: str
    initial_balance: float = 10000.0


class BacktestResponse(BaseModel):
    total_trades: int
    winning_trades: int
    losing_trades: int
    total_return: float
    max_drawdown: float
    sharpe_ratio: float
    equity_curve: List[float]
    trades: List[Dict[str, Any]]


class StrategyTemplate(BaseModel):
    id: str
    name: str
    description: str
    difficulty: str
    code: str
