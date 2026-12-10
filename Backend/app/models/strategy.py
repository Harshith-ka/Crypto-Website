from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Text, JSON, Enum as SQLEnum
from sqlalchemy.sql import func
from app.database import Base
import enum


class StrategyType(str, enum.Enum):
    PRESET = "preset"
    CUSTOM = "custom"


class Strategy(Base):
    __tablename__ = "strategies"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Strategy info
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    strategy_type = Column(String, nullable=False)  # "preset" or "custom"
    
    # Code (for custom strategies)
    code = Column(Text, nullable=True)
    parameters = Column(JSON, nullable=True)  # Strategy parameters as JSON
    
    # Status
    is_active = Column(Boolean, default=False)
    is_deployed = Column(Boolean, default=False)
    
    # Performance metrics
    total_return = Column(Float, default=0.0)
    win_rate = Column(Float, default=0.0)
    max_drawdown = Column(Float, default=0.0)
    profit_factor = Column(Float, default=0.0)
    sharpe_ratio = Column(Float, default=0.0)
    total_trades = Column(Integer, default=0)
    winning_trades = Column(Integer, default=0)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_run_at = Column(DateTime(timezone=True), nullable=True)
