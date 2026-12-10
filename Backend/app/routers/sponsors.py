from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.sponsor import Sponsor, CampusProgram, Prize
from app.models.competition import Competition, CompetitionParticipant
from app.schemas.sponsor import (
    SponsorCreate, SponsorResponse,
    CampusProgramCreate, CampusProgramResponse,
    SponsoredCompetitionCreate, PublicTournamentResponse
)
from app.utils.dependencies import get_current_user
import random
import string
from datetime import datetime

router = APIRouter()


# Sponsor Management
@router.post("/sponsors", response_model=SponsorResponse)
async def create_sponsor(
    sponsor: SponsorCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new sponsor (admin only)"""
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    new_sponsor = Sponsor(**sponsor.dict())
    db.add(new_sponsor)
    db.commit()
    db.refresh(new_sponsor)
    return new_sponsor


@router.get("/sponsors", response_model=List[SponsorResponse])
async def get_sponsors(
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    """Get all sponsors"""
    query = db.query(Sponsor)
    if active_only:
        query = query.filter(Sponsor.is_active == True)
    return query.all()


@router.get("/sponsors/{sponsor_id}", response_model=SponsorResponse)
async def get_sponsor(sponsor_id: int, db: Session = Depends(get_db)):
    """Get sponsor by ID"""
    sponsor = db.query(Sponsor).filter(Sponsor.id == sponsor_id).first()
    if not sponsor:
        raise HTTPException(status_code=404, detail="Sponsor not found")
    return sponsor


# Campus Programs
@router.post("/campus-programs", response_model=CampusProgramResponse)
async def create_campus_program(
    program: CampusProgramCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create campus ambassador program"""
    # Generate unique referral code
    referral_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
    
    new_program = CampusProgram(
        university_name=program.university_name,
        ambassador_user_id=program.ambassador_user_id,
        referral_code=referral_code
    )
    db.add(new_program)
    db.commit()
    db.refresh(new_program)
    return new_program


@router.get("/campus-programs", response_model=List[CampusProgramResponse])
async def get_campus_programs(
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    """Get all campus programs"""
    query = db.query(CampusProgram)
    if active_only:
        query = query.filter(CampusProgram.is_active == True)
    return query.all()


@router.get("/campus-programs/{program_id}", response_model=CampusProgramResponse)
async def get_campus_program(program_id: int, db: Session = Depends(get_db)):
    """Get campus program by ID"""
    program = db.query(CampusProgram).filter(CampusProgram.id == program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="Campus program not found")
    return program


@router.post("/campus-programs/{program_id}/track-referral")
async def track_referral(
    program_id: int,
    referral_code: str,
    db: Session = Depends(get_db)
):
    """Track a referral for campus program"""
    program = db.query(CampusProgram).filter(
        CampusProgram.id == program_id,
        CampusProgram.referral_code == referral_code
    ).first()
    
    if not program:
        raise HTTPException(status_code=404, detail="Invalid referral code")
    
    program.total_referrals += 1
    db.commit()
    return {"message": "Referral tracked successfully", "total_referrals": program.total_referrals}


# Public Tournaments
@router.get("/public-tournaments", response_model=List[PublicTournamentResponse])
async def get_public_tournaments(
    status_filter: str = None,  # "upcoming", "active", "completed"
    prize_type: str = None,
    db: Session = Depends(get_db)
):
    """Get all public tournaments"""
    query = db.query(Competition).filter(Competition.is_public == True)
    
    if status_filter:
        query = query.filter(Competition.status == status_filter)
    
    if prize_type:
        query = query.filter(Competition.prize_type == prize_type)
    
    competitions = query.all()
    
    # Add participant count
    results = []
    for comp in competitions:
        participant_count = db.query(CompetitionParticipant).filter(
            CompetitionParticipant.competition_id == comp.id
        ).count()
        
        results.append({
            "id": comp.id,
            "name": comp.name,
            "description": comp.description,
            "competition_type": comp.competition_type.value,
            "status": comp.status.value,
            "sponsor_name": comp.sponsor_name,
            "sponsor_logo_url": comp.sponsor_logo_url,
            "prize_pool": comp.prize_pool,
            "prize_type": comp.prize_type,
            "entry_fee": comp.entry_fee,
            "participant_count": participant_count,
            "start_date": comp.start_date,
            "end_date": comp.end_date
        })
    
    return results


@router.post("/sponsored-competitions")
async def create_sponsored_competition(
    competition: SponsoredCompetitionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a sponsored competition with prizes"""
    # Get sponsor info if provided
    sponsor_name = None
    sponsor_logo_url = None
    
    if competition.sponsor_id:
        sponsor = db.query(Sponsor).filter(Sponsor.id == competition.sponsor_id).first()
        if sponsor:
            sponsor_name = sponsor.name
            sponsor_logo_url = sponsor.logo_url
    
    # Create competition
    new_competition = Competition(
        name=competition.name,
        description=competition.description,
        competition_type=competition.competition_type,
        sponsor_id=competition.sponsor_id,
        sponsor_name=sponsor_name,
        sponsor_logo_url=sponsor_logo_url,
        prize_pool=competition.prize_pool,
        prize_type=competition.prize_type,
        entry_fee=competition.entry_fee,
        is_public=competition.is_public,
        initial_balance=competition.initial_balance,
        max_leverage=competition.max_leverage,
        allowed_symbols=str(competition.allowed_symbols),
        allowed_asset_types=str(competition.allowed_asset_types),
        start_date=competition.start_date,
        end_date=competition.end_date,
        status="upcoming"
    )
    
    db.add(new_competition)
    db.commit()
    db.refresh(new_competition)
    
    # Create prizes
    for prize_data in competition.prizes:
        prize = Prize(
            competition_id=new_competition.id,
            rank=prize_data.rank,
            prize_type=prize_data.prize_type,
            prize_value=prize_data.prize_value,
            prize_description=prize_data.prize_description
        )
        db.add(prize)
    
    db.commit()
    
    return {
        "message": "Sponsored competition created successfully",
        "competition_id": new_competition.id,
        "name": new_competition.name
    }


@router.post("/competitions/{competition_id}/join")
async def join_public_tournament(
    competition_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Join a public tournament"""
    competition = db.query(Competition).filter(Competition.id == competition_id).first()
    
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    if not competition.is_public:
        raise HTTPException(status_code=403, detail="This is a private competition")
    
    # Check if already joined
    existing = db.query(CompetitionParticipant).filter(
        CompetitionParticipant.competition_id == competition_id,
        CompetitionParticipant.user_id == current_user.id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already joined this competition")
    
    # Check entry fee (if applicable)
    if competition.entry_fee > 0:
        # Deduct from user's wallet (virtual currency)
        from app.services.wallet_service import WalletService
        wallet = WalletService.get_wallet(current_user.id, db)
        
        if wallet.balance < competition.entry_fee:
            raise HTTPException(status_code=400, detail="Insufficient balance for entry fee")
        
        wallet.balance -= competition.entry_fee
        db.commit()
    
    # Join competition
    participant = CompetitionParticipant(
        competition_id=competition_id,
        user_id=current_user.id,
        starting_balance=competition.initial_balance,
        current_balance=competition.initial_balance
    )
    
    db.add(participant)
    db.commit()
    
    return {
        "message": "Successfully joined tournament",
        "competition_id": competition_id,
        "starting_balance": competition.initial_balance
    }
