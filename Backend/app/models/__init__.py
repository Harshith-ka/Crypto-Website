# Import all models here for Alembic to detect them
from app.models.user import User
from app.models.wallet import Wallet
from app.models.trade import Trade
from app.models.position import Position
from app.models.strategy import Strategy
from app.models.alert import Alert
from app.models.achievement import Achievement, UserAchievement

__all__ = [
    "User",
    "Wallet",
    "Trade",
    "Position",
    "Strategy",
    "Alert",
    "Achievement",
    "UserAchievement",
]
