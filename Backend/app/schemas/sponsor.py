from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# Sponsor Schemas
class SponsorCreate(BaseModel):
    name: str
    description: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    website: Optional[str] = None
    logo_url: Optional[str] = None
    budget: float = 0.0


class SponsorResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    logo_url: Optional[str]
    website: Optional[str]
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Campus Program Schemas
class CampusProgramCreate(BaseModel):
    university_name: str
    ambassador_user_id: int


class CampusProgramResponse(BaseModel):
    id: int
    university_name: str
    ambassador_user_id: int
    referral_code: str
    total_referrals: int
    active_competitions: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# Prize Schemas
class PrizeCreate(BaseModel):
    rank: int
    prize_type: str  # "virtual_money", "badge", "merchandise", "real_money"
    prize_value: Optional[float] = None
    prize_description: str


class PrizeResponse(BaseModel):
    id: int
    rank: int
    prize_type: str
    prize_value: Optional[float]
    prize_description: str
    winner_user_id: Optional[int]
    awarded_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Enhanced Competition Schemas
class SponsoredCompetitionCreate(BaseModel):
    name: str
    description: str
    competition_type: str = "sponsored"
    sponsor_id: Optional[int] = None
    prize_pool: float = 0.0
    prize_type: str = "virtual"
    entry_fee: float = 0.0
    is_public: bool = True
    initial_balance: float = 100000.0
    max_leverage: int = 10
    allowed_symbols: List[str] = []
    allowed_asset_types: List[str] = ["crypto"]
    start_date: datetime
    end_date: datetime
    prizes: List[PrizeCreate] = []


class PublicTournamentResponse(BaseModel):
    id: int
    name: str
    description: str
    competition_type: str
    status: str
    sponsor_name: Optional[str]
    sponsor_logo_url: Optional[str]
    prize_pool: float
    prize_type: str
    entry_fee: float
    participant_count: int
    start_date: datetime
    end_date: datetime
    
    class Config:
        from_attributes = True
