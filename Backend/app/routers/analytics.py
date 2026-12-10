from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.analytics import PortfolioSummary, PerformanceMetrics
from app.services.analytics_service import AnalyticsService
from app.utils.dependencies import get_current_user

router = APIRouter()


@router.get("/portfolio", response_model=PortfolioSummary)
async def get_portfolio_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete portfolio summary with analytics"""
    summary = AnalyticsService.get_portfolio_summary(current_user.id, db)
    
    if not summary:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    
    return summary


@router.get("/metrics", response_model=PerformanceMetrics)
async def get_performance_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get performance metrics"""
    metrics = AnalyticsService.calculate_performance_metrics(current_user.id, db)
    return metrics


@router.get("/equity-curve")
async def get_equity_curve(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get equity curve data"""
    curve = AnalyticsService.get_equity_curve(current_user.id, db)
    return {"equity_curve": curve}


@router.get("/symbols")
async def get_symbol_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get trading statistics by symbol"""
    stats = AnalyticsService.get_symbol_stats(current_user.id, db)
    return {"symbols": stats}
