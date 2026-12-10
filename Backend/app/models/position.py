from sqlalchemy import Column, Integer, String, Float, ForeignKey, Enum as SQLEnum
from app.database import Base
from app.models.trade import OrderSide


class Position(Base):
    __tablename__ = "positions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    trade_id = Column(Integer, ForeignKey("trades.id"), nullable=False)
    
    # Position details
    symbol = Column(String, nullable=False)
    side = Column(SQLEnum(OrderSide), nullable=False)
    quantity = Column(Float, nullable=False)
    entry_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=False)
    leverage = Column(Float, default=1.0)
    
    # Risk management
    stop_loss = Column(Float, nullable=True)
    take_profit = Column(Float, nullable=True)
    trailing_stop = Column(Float, nullable=True)
    
    # Margin & PnL
    margin_used = Column(Float, nullable=False)
    unrealized_pnl = Column(Float, default=0.0)
    unrealized_pnl_percent = Column(Float, default=0.0)
    
    # Liquidation
    # Liquidation
    liquidation_price = Column(Float, nullable=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=True)
