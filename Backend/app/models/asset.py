from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, Enum as SQLEnum
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum


class AssetType(enum.Enum):
    CRYPTO = "crypto"
    INDIAN_STOCK = "indian_stock"
    US_STOCK = "us_stock"
    ETF = "etf"


class Asset(Base):
    __tablename__ = "assets"
    
    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    
    asset_type = Column(SQLEnum(AssetType), nullable=False)
    exchange = Column(String)  # NSE, BSE, NYSE, NASDAQ, etc.
    currency = Column(String, default="USD")  # USD, INR
    
    # Market data (cached)
    current_price = Column(Float)
    price_change_24h = Column(Float)
    volume_24h = Column(Float)
    market_cap = Column(Float)
    
    # Trading info
    is_tradeable = Column(Boolean, default=True)
    min_order_size = Column(Float, default=0.001)
    
    # Market hours (for stocks)
    market_open_time = Column(String)  # "09:15" for IST
    market_close_time = Column(String)  # "15:30" for IST
    
    last_updated = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Asset {self.symbol} ({self.asset_type.value})>"
