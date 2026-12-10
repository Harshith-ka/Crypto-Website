from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class CompetitionCreate(BaseModel):
    name: str
    description: Optional[str] = None
    competition_type: str  # "weekly", "monthly", "custom"
    initial_balance: float = 10000.0
    max_leverage: int = 10
    allowed_symbols: Optional[List[str]] = None
    start_date: datetime
    end_date: datetime
    prize_pool: Optional[float] = 0.0


class CompetitionResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    competition_type: str
    status: str
    initial_balance: float
    max_leverage: int
    allowed_symbols: Optional[str]
    start_date: datetime
    end_date: datetime
    prize_pool: float
    participant_count: int
    
    class Config:
        from_attributes = True


class ParticipantStats(BaseModel):
    id: int
    user_id: int
    username: str
    current_balance: float
    total_return: float
    total_return_percent: float
    total_trades: int
    win_rate: float
    max_drawdown: float
    sharpe_ratio: Optional[float]
    rank: Optional[int]
    
    class Config:
        from_attributes = True


class LeaderboardEntry(BaseModel):
    user_id: int
    username: str
    total_return_percent: float
    total_trades: int
    win_rate: float
    global_rank: Optional[int]
    competitions_won: int


class CompetitionLeaderboard(BaseModel):
    competition_id: int
    competition_name: str
    participants: List[ParticipantStats]


class GlobalLeaderboard(BaseModel):
    period: str  # "all_time", "weekly", "monthly"
    entries: List[LeaderboardEntry]
