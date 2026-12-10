from pydantic import BaseModel
from typing import List, Optional


class PerformanceMetrics(BaseModel):
    total_trades: int
    winning_trades: int
    losing_trades: int
    win_rate: float
    total_pnl: float
    total_return_percent: float
    avg_win: float
    avg_loss: float
    profit_factor: float
    max_drawdown: float
    max_drawdown_percent: float
    sharpe_ratio: Optional[float] = None
    sortino_ratio: Optional[float] = None


class EquityPoint(BaseModel):
    timestamp: str
    balance: float
    pnl: float


class TradeStats(BaseModel):
    symbol: str
    total_trades: int
    winning_trades: int
    total_pnl: float
    win_rate: float


class PortfolioSummary(BaseModel):
    current_balance: float
    initial_balance: float
    total_return: float
    total_return_percent: float
    open_positions: int
    total_margin_used: float
    unrealized_pnl: float
    realized_pnl: float
    metrics: PerformanceMetrics
    equity_curve: List[EquityPoint]
    top_symbols: List[TradeStats]
