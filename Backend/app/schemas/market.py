from pydantic import BaseModel
from typing import List, Optional


class CoinPrice(BaseModel):
    symbol: str
    price: float
    price_change_24h: float
    price_change_percent_24h: float
    volume_24h: float
    high_24h: float
    low_24h: float
    market_cap: Optional[float] = None


class Candlestick(BaseModel):
    timestamp: int
    open: float
    high: float
    low: float
    close: float
    volume: float


class CoinDetails(BaseModel):
    id: str
    symbol: str
    name: str
    description: Optional[str] = None
    market_cap: Optional[float] = None
    circulating_supply: Optional[float] = None
    total_supply: Optional[float] = None
    max_supply: Optional[float] = None
    ath: Optional[float] = None
    ath_date: Optional[str] = None
    atl: Optional[float] = None
    atl_date: Optional[str] = None


class MarketOverview(BaseModel):
    coins: List[CoinPrice]
    total_market_cap: Optional[float] = None
    total_volume: Optional[float] = None
