from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime


class Sponsor(Base):
    __tablename__ = "sponsors"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    logo_url = Column(Text)
    description = Column(Text)
    contact_email = Column(String)
    website = Column(String)
    budget = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    competitions = relationship("Competition", back_populates="sponsor")


class CampusProgram(Base):
    __tablename__ = "campus_programs"
    
    id = Column(Integer, primary_key=True, index=True)
    university_name = Column(String, nullable=False)
    ambassador_user_id = Column(Integer, ForeignKey("users.id"))
    referral_code = Column(String, unique=True, nullable=False)
    
    total_referrals = Column(Integer, default=0)
    active_competitions = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    ambassador = relationship("User")


class Prize(Base):
    __tablename__ = "prizes"
    
    id = Column(Integer, primary_key=True, index=True)
    competition_id = Column(Integer, ForeignKey("competitions.id"))
    
    rank = Column(Integer, nullable=False)  # 1st, 2nd, 3rd place
    prize_type = Column(String, nullable=False)  # "virtual_money", "badge", "merchandise", "real_money"
    prize_value = Column(Float)  # Amount or value
    prize_description = Column(Text)  # Description of prize
    
    winner_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    awarded_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    competition = relationship("Competition", back_populates="prizes")
    winner = relationship("User")
