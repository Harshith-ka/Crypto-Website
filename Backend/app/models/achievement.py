from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from app.database import Base


class Achievement(Base):
    __tablename__ = "achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Achievement details
    name = Column(String, unique=True, nullable=False)
    description = Column(String, nullable=False)
    badge_icon = Column(String, nullable=True)
    xp_reward = Column(Integer, default=0)
    
    # Requirements
    requirement_type = Column(String, nullable=False)  # e.g., "trades", "profit", "streak"
    requirement_value = Column(Integer, nullable=False)


class UserAchievement(Base):
    __tablename__ = "user_achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    achievement_id = Column(Integer, ForeignKey("achievements.id"), nullable=False)
    
    # Status
    is_unlocked = Column(Boolean, default=False)
    progress = Column(Integer, default=0)
    
    # Metadata
    unlocked_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
