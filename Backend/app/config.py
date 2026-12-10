from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import os


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env" if os.path.exists(".env") else None,
        env_file_encoding="utf-8",
        extra="ignore"
    )
    
    # Database
    DATABASE_URL: str = "sqlite:///./stocklab.db"
    REDIS_URL: str = "redis://localhost:6379"
    
    # JWT
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # API Keys
    COINGECKO_API_KEY: str = ""
    
    # App Configuration
    APP_NAME: str = "StockLab"
    INITIAL_BALANCE: float = 100000  # ₹1 lakh initial balance
    CURRENCY: str = "INR"
    DEBUG: bool = False
    
    # Paper Trading Limits (like StockGro)
    MAX_PAPER_MONEY: float = 100000000  # ₹10 Crores maximum virtual money
    
    # Default Asset Types (stocks first, crypto as feature)
    DEFAULT_ASSET_TYPES: List[str] = ["indian_stock", "us_stock", "etf", "crypto"]
    
    # CORS
    ALLOWED_ORIGINS: List[str] = ["*"]


settings = Settings()
