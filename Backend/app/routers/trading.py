from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.trading import PlaceOrder, ClosePosition, ModifyPosition, TradeResponse, PositionResponse
from app.services.trading_engine import TradingEngine
from app.services.binance_service import get_24h_ticker
from app.utils.dependencies import get_current_user

router = APIRouter()


@router.post("/orders", response_model=TradeResponse)
async def place_order(
    order: PlaceOrder,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Place a new trade order"""
    try:
        # Get current market price
        ticker = await get_24h_ticker(order.symbol)
        current_price = float(ticker['lastPrice'])
        
        trade = TradingEngine.place_order(
            user_id=current_user.id,
            symbol=order.symbol,
            order_type=order.order_type,
            side=order.side,
            quantity=order.quantity,
            price=order.price,
            leverage=order.leverage,
            stop_loss=order.stop_loss,
            take_profit=order.take_profit,
            trailing_stop=order.trailing_stop,
            current_market_price=current_price,
            db=db,
            competition_id=order.competition_id
        )
        
        return trade
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/positions", response_model=List[PositionResponse])
async def get_positions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all open positions"""
    positions = TradingEngine.get_open_positions(current_user.id, db)
    return positions


@router.post("/positions/{position_id}/close", response_model=TradeResponse)
async def close_position(
    position_id: int,
    close_data: ClosePosition,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Close a position (fully or partially)"""
    try:
        # Get position to find symbol
        from app.models.position import Position
        position = db.query(Position).filter(
            Position.id == position_id,
            Position.user_id == current_user.id
        ).first()
        
        if not position:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Position not found")
            
        # Get current market price
        ticker = await get_24h_ticker(position.symbol)
        current_price = float(ticker['lastPrice'])
        
        trade = TradingEngine.close_position(
            position_id=position_id,
            user_id=current_user.id,
            current_price=current_price,
            quantity=close_data.quantity,
            db=db
        )
        
        return trade
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.patch("/positions/{position_id}", response_model=PositionResponse)
async def modify_position(
    position_id: int,
    modify_data: ModifyPosition,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Modify position risk parameters"""
    try:
        position = TradingEngine.modify_position(
            position_id=position_id,
            user_id=current_user.id,
            stop_loss=modify_data.stop_loss,
            take_profit=modify_data.take_profit,
            trailing_stop=modify_data.trailing_stop,
            db=db
        )
        
        return position
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/history", response_model=List[TradeResponse])
async def get_trade_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get trade history"""
    from app.models.trade import Trade
    
    trades = db.query(Trade).filter(
        Trade.user_id == current_user.id
    ).order_by(Trade.opened_at.desc()).limit(limit).all()
    
    return trades
