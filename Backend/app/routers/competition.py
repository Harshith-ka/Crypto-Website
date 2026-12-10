from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.competition import (
    CompetitionCreate, CompetitionResponse, CompetitionLeaderboard,
    GlobalLeaderboard, ParticipantStats
)
from app.services.competition_service import CompetitionService
from app.utils.dependencies import get_current_user

router = APIRouter()


@router.post("", response_model=CompetitionResponse)
async def create_competition(
    competition: CompetitionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new competition (admin only)"""
    
    # In production, add admin check here
    
    comp = CompetitionService.create_competition(
        name=competition.name,
        description=competition.description,
        competition_type=competition.competition_type,
        start_date=competition.start_date,
        end_date=competition.end_date,
        initial_balance=competition.initial_balance,
        max_leverage=competition.max_leverage,
        allowed_symbols=competition.allowed_symbols,
        prize_pool=competition.prize_pool or 0.0,
        db=db
    )
    
    return {
        **comp.__dict__,
        'participant_count': 0
    }


@router.get("", response_model=List[CompetitionResponse])
async def get_competitions(
    status: str = None,
    db: Session = Depends(get_db)
):
    """Get all competitions"""
    
    from app.models.competition import Competition, CompetitionStatus
    
    query = db.query(Competition)
    
    if status:
        query = query.filter(Competition.status == CompetitionStatus(status))
    
    competitions = query.all()
    
    result = []
    for comp in competitions:
        result.append({
            **comp.__dict__,
            'participant_count': len(comp.participants)
        })
    
    return result


@router.get("/active", response_model=List[CompetitionResponse])
async def get_active_competitions(db: Session = Depends(get_db)):
    """Get active competitions"""
    
    competitions = CompetitionService.get_active_competitions(db)
    
    result = []
    for comp in competitions:
        result.append({
            **comp.__dict__,
            'participant_count': len(comp.participants)
        })
    
    return result


@router.post("/{competition_id}/join")
async def join_competition(
    competition_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Join a competition"""
    
    try:
        participant = CompetitionService.join_competition(
            user_id=current_user.id,
            competition_id=competition_id,
            db=db
        )
        
        return {
            "message": "Successfully joined competition",
            "participant_id": participant.id
        }
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/{competition_id}/leaderboard", response_model=CompetitionLeaderboard)
async def get_competition_leaderboard(
    competition_id: int,
    db: Session = Depends(get_db)
):
    """Get leaderboard for a competition"""
    
    from app.models.competition import Competition
    
    competition = db.query(Competition).filter(Competition.id == competition_id).first()
    
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    # Update rankings
    CompetitionService.calculate_rankings(competition_id, db)
    
    leaderboard = CompetitionService.get_competition_leaderboard(competition_id, db)
    
    return {
        'competition_id': competition_id,
        'competition_name': competition.name,
        'participants': leaderboard
    }


@router.get("/leaderboard/global", response_model=GlobalLeaderboard)
async def get_global_leaderboard(
    period: str = "all_time",
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get global leaderboard"""
    
    if period not in ["all_time", "weekly", "monthly"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid period. Must be 'all_time', 'weekly', or 'monthly'"
        )
    
    # Update global leaderboard
    CompetitionService.update_global_leaderboard(db)
    
    entries = CompetitionService.get_global_leaderboard(period, db, limit)
    
    return {
        'period': period,
        'entries': entries
    }


@router.post("/weekly/create")
async def create_weekly_competition(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new weekly competition (admin only)"""
    
    # In production, add admin check here
    
    competition = CompetitionService.create_weekly_competition(db)
    
    return {
        "message": "Weekly competition created",
        "competition_id": competition.id,
        "name": competition.name
    }
