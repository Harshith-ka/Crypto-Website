from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Enum as SQLEnum, Text
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum


class CompetitionType(enum.Enum):
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    CUSTOM = "custom"
    SPONSORED = "sponsored"
    CAMPUS = "campus"


class CompetitionStatus(enum.Enum):
    UPCOMING = "upcoming"
    ACTIVE = "active"
    COMPLETED = "completed"


class Competition(Base):
    __tablename__ = "competitions"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String)
    competition_type = Column(SQLEnum(CompetitionType), default=CompetitionType.WEEKLY)
    status = Column(SQLEnum(CompetitionStatus), default=CompetitionStatus.UPCOMING)
    
    # Sponsor/Brand Partnership (NEW)
    sponsor_id = Column(Integer, ForeignKey("sponsors.id"), nullable=True)
    sponsor_name = Column(String, nullable=True)  # Cached for display
    sponsor_logo_url = Column(Text, nullable=True)
    
    # Prize System (ENHANCED)
    prize_pool = Column(Float, default=0.0)
    prize_type = Column(String, default="virtual")  # "virtual", "badge", "merchandise", "real_money"
    prize_distribution = Column(String)  # JSON object
    
    # Entry System (NEW)
    entry_fee = Column(Float, default=0.0)  # Virtual currency entry fee
    is_public = Column(Boolean, default=True)  # Public tournaments vs private
    
    # Campus Program (NEW)
    campus_program_id = Column(Integer, ForeignKey("campus_programs.id"), nullable=True)
    
    # Competition parameters
    initial_balance = Column(Float, default=10000.0)
    max_leverage = Column(Integer, default=10)
    allowed_symbols = Column(String)  # JSON array of symbols
    allowed_asset_types = Column(String, default='["crypto"]')  # NEW: crypto, stocks, etfs
    
    # Timing
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    participants = relationship("CompetitionParticipant", back_populates="competition")
    sponsor = relationship("Sponsor", back_populates="competitions")
    prizes = relationship("Prize", back_populates="competition")
    campus_program = relationship("CampusProgram")


class CompetitionParticipant(Base):
    __tablename__ = "competition_participants"
    
    id = Column(Integer, primary_key=True, index=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Performance metrics
    starting_balance = Column(Float, default=10000.0)
    current_balance = Column(Float, default=10000.0)
    total_return = Column(Float, default=0.0)
    total_return_percent = Column(Float, default=0.0)
    
    total_trades = Column(Integer, default=0)
    winning_trades = Column(Integer, default=0)
    win_rate = Column(Float, default=0.0)
    
    max_drawdown = Column(Float, default=0.0)
    sharpe_ratio = Column(Float, nullable=True)
    
    # Ranking
    rank = Column(Integer, nullable=True)
    
    # Timestamps
    joined_at = Column(DateTime, default=datetime.utcnow)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    competition = relationship("Competition", back_populates="participants")
    user = relationship("User")


class Leaderboard(Base):
    __tablename__ = "leaderboards"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Overall stats
    total_return = Column(Float, default=0.0)
    total_return_percent = Column(Float, default=0.0)
    total_trades = Column(Integer, default=0)
    win_rate = Column(Float, default=0.0)
    
    # Rankings
    global_rank = Column(Integer, nullable=True)
    weekly_rank = Column(Integer, nullable=True)
    monthly_rank = Column(Integer, nullable=True)
    
    # Achievements
    competitions_won = Column(Integer, default=0)
    total_competitions = Column(Integer, default=0)
    
    # Timestamps
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User")
