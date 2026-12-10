from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.strategy import Strategy, StrategyType
from app.schemas.strategy import (
    StrategyCreate, StrategyUpdate, StrategyResponse,
    BacktestRequest, BacktestResponse, StrategyTemplate
)
from app.services.strategy_executor import StrategyExecutor, BacktestEngine
from app.services.strategy_templates import STRATEGY_TEMPLATES
from app.utils.dependencies import get_current_user
from datetime import datetime

router = APIRouter()


@router.get("/templates", response_model=List[StrategyTemplate])
async def get_templates():
    """Get all available strategy templates"""
    templates = []
    for template_id, template_data in STRATEGY_TEMPLATES.items():
        templates.append(StrategyTemplate(
            id=template_id,
            name=template_data['name'],
            description=template_data['description'],
            difficulty=template_data['difficulty'],
            code=template_data['code']
        ))
    return templates


@router.get("/templates/{template_id}", response_model=StrategyTemplate)
async def get_template(template_id: str):
    """Get a specific strategy template"""
    if template_id not in STRATEGY_TEMPLATES:
        raise HTTPException(status_code=404, detail="Template not found")
        
    template_data = STRATEGY_TEMPLATES[template_id]
    return StrategyTemplate(
        id=template_id,
        name=template_data['name'],
        description=template_data['description'],
        difficulty=template_data['difficulty'],
        code=template_data['code']
    )


@router.post("/validate")
async def validate_strategy(code: str):
    """Validate strategy code without saving"""
    is_valid, message = StrategyExecutor.validate_strategy(code)
    
    if is_valid:
        return {"valid": True, "message": message}
    else:
        return {"valid": False, "error": message}


@router.post("", response_model=StrategyResponse)
async def create_strategy(
    strategy: StrategyCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new strategy"""
    
    # Validate code
    is_valid, message = StrategyExecutor.validate_strategy(strategy.code)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid strategy code: {message}"
        )
    
    # Create strategy
    db_strategy = Strategy(
        user_id=current_user.id,
        name=strategy.name,
        description=strategy.description,
        strategy_type=StrategyType(strategy.strategy_type),
        code=strategy.code,
        parameters=strategy.parameters or {}
    )
    
    db.add(db_strategy)
    db.commit()
    db.refresh(db_strategy)
    
    return db_strategy


@router.get("", response_model=List[StrategyResponse])
async def get_strategies(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all user strategies"""
    strategies = db.query(Strategy).filter(
        Strategy.user_id == current_user.id
    ).all()
    
    return strategies


@router.get("/{strategy_id}", response_model=StrategyResponse)
async def get_strategy(
    strategy_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific strategy"""
    strategy = db.query(Strategy).filter(
        Strategy.id == strategy_id,
        Strategy.user_id == current_user.id
    ).first()
    
    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")
        
    return strategy


@router.patch("/{strategy_id}", response_model=StrategyResponse)
async def update_strategy(
    strategy_id: int,
    strategy_update: StrategyUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a strategy"""
    strategy = db.query(Strategy).filter(
        Strategy.id == strategy_id,
        Strategy.user_id == current_user.id
    ).first()
    
    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")
    
    # Validate code if being updated
    if strategy_update.code:
        is_valid, message = StrategyExecutor.validate_strategy(strategy_update.code)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid strategy code: {message}"
            )
        strategy.code = strategy_update.code
    
    # Update other fields
    if strategy_update.name:
        strategy.name = strategy_update.name
    if strategy_update.description is not None:
        strategy.description = strategy_update.description
    if strategy_update.parameters is not None:
        strategy.parameters = strategy_update.parameters
    if strategy_update.is_active is not None:
        strategy.is_active = strategy_update.is_active
        
    db.commit()
    db.refresh(strategy)
    
    return strategy


@router.delete("/{strategy_id}")
async def delete_strategy(
    strategy_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a strategy"""
    strategy = db.query(Strategy).filter(
        Strategy.id == strategy_id,
        Strategy.user_id == current_user.id
    ).first()
    
    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found")
    
    db.delete(strategy)
    db.commit()
    
    return {"message": "Strategy deleted successfully"}


@router.post("/backtest", response_model=BacktestResponse)
async def run_backtest(
    backtest_request: BacktestRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Run a backtest on a strategy"""
    
    # Get strategy code
    if backtest_request.strategy_id:
        strategy = db.query(Strategy).filter(
            Strategy.id == backtest_request.strategy_id,
            Strategy.user_id == current_user.id
        ).first()
        
        if not strategy:
            raise HTTPException(status_code=404, detail="Strategy not found")
            
        code = strategy.code
    elif backtest_request.code:
        code = backtest_request.code
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either strategy_id or code must be provided"
        )
    
    # Get historical data (simplified - in production, fetch from database or API)
    # For now, return mock results
    from app.services.binance_service import get_klines
    
    try:
        # Fetch historical klines
        klines = await get_klines(
            backtest_request.symbol,
            "1h",  # 1 hour interval
            1000  # Max limit
        )
        
        # Convert to format expected by backtest engine
        historical_data = []
        for kline in klines:
            historical_data.append({
                'timestamp': kline[0],
                'open': float(kline[1]),
                'high': float(kline[2]),
                'low': float(kline[3]),
                'close': float(kline[4]),
                'volume': float(kline[5])
            })
        
        # Run backtest
        results = BacktestEngine.run_backtest(
            code=code,
            symbol=backtest_request.symbol,
            historical_data=historical_data,
            initial_balance=backtest_request.initial_balance
        )
        
        if 'error' in results:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=results['error']
            )
        
        return BacktestResponse(**results)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Backtest failed: {str(e)}"
        )
