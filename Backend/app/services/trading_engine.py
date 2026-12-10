from sqlalchemy.orm import Session
from app.models.trade import Trade, OrderType, OrderSide, TradeStatus
from app.models.position import Position
from app.models.user import User
from app.services.wallet_service import WalletService
from datetime import datetime
from typing import Optional, List


class TradingEngine:
    """Core trading engine for order execution and position management"""
    
    @staticmethod
    def place_order(
        user_id: int,
        symbol: str,
        order_type: str,
        side: str,
        quantity: float,
        price: Optional[float],
        leverage: float,
        stop_loss: Optional[float],
        take_profit: Optional[float],
        trailing_stop: Optional[float],
        current_market_price: float,
        db: Session,
        competition_id: Optional[int] = None
    ) -> Trade:
        """Execute a trade order"""
        
        # Determine execution price
        if order_type == "market":
            execution_price = current_market_price
        else:  # limit order
            if not price:
                raise ValueError("Price required for limit orders")
            execution_price = price
            
        # Calculate margin required
        position_value = execution_price * quantity
        margin_required = position_value / leverage
        
        # Check if user has sufficient margin
        # Check available margin
        if competition_id:
            from app.models.competition import CompetitionParticipant
            participant = db.query(CompetitionParticipant).filter(
                CompetitionParticipant.user_id == user_id,
                CompetitionParticipant.competition_id == competition_id
            ).first()
            
            if not participant:
                raise ValueError("User is not a participant in this competition")
                
            available_balance = participant.current_balance  # Simplified margin check for competition
            if available_balance < margin_required:
                raise ValueError(f"Insufficient competition balance. Required: {margin_required}, Available: {available_balance}")
        else:
            # Regular wallet check
            if not WalletService.check_margin_available(user_id, margin_required, db):
                raise ValueError("Insufficient margin available")
            
        # Create trade record
        trade = Trade(
            user_id=user_id,
            symbol=symbol,
            order_type=OrderType(order_type),
            side=OrderSide(side),
            entry_price=execution_price,
            quantity=quantity,
            leverage=leverage,
            stop_loss=stop_loss,
            take_profit=take_profit,
            trailing_stop=trailing_stop,
            status=TradeStatus.OPEN,
            competition_id=competition_id
        )
        
        db.add(trade)
        db.flush()  # Get trade ID
        
        # Create position
        position = Position(
            user_id=user_id,
            trade_id=trade.id,
            symbol=symbol,
            side=OrderSide(side),
            quantity=quantity,
            entry_price=execution_price,
            current_price=execution_price,
            leverage=leverage,
            stop_loss=stop_loss,
            take_profit=take_profit,
            trailing_stop=trailing_stop,
            margin_used=margin_required,
            unrealized_pnl=0.0,
            unrealized_pnl_percent=0.0,
            liquidation_price=TradingEngine._calculate_liquidation_price(
                execution_price, leverage, side
            ),
            competition_id=competition_id
        )
        
        db.add(position)
        
        # Allocate margin
        # Allocate margin
        if competition_id:
            # For competition, we just deduct from current balance (simplified model)
            participant.current_balance -= margin_required
            # In a full model, we'd track used_margin separately on participant
        else:
            WalletService.allocate_margin(user_id, margin_required, db)
        
        # Update user stats
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.total_trades += 1
            
        db.commit()
        db.refresh(trade)
        
        return trade
        
    @staticmethod
    def close_position(
        position_id: int,
        user_id: int,
        current_price: float,
        quantity: Optional[float],
        db: Session
    ) -> Trade:
        """Close a position (fully or partially)"""
        
        position = db.query(Position).filter(
            Position.id == position_id,
            Position.user_id == user_id
        ).first()
        
        if not position:
            raise ValueError("Position not found")
            
        # Determine close quantity
        close_quantity = quantity if quantity else position.quantity
        
        if close_quantity > position.quantity:
            raise ValueError("Close quantity exceeds position size")
            
        # Calculate PnL
        if position.side == OrderSide.BUY:
            pnl = (current_price - position.entry_price) * close_quantity * position.leverage
        else:  # SELL
            pnl = (position.entry_price - current_price) * close_quantity * position.leverage
            
        # Calculate fees (0.1% for simulation)
        fees = (position.entry_price * close_quantity * 0.001) + (current_price * close_quantity * 0.001)
        realized_pnl = pnl - fees
        
        # Update trade record
        trade = db.query(Trade).filter(Trade.id == position.trade_id).first()
        if trade:
            trade.exit_price = current_price
            trade.realized_pnl = realized_pnl
            trade.fees = fees
            trade.closed_at = datetime.utcnow()
            
            if close_quantity == position.quantity:
                trade.status = TradeStatus.CLOSED
                
        # Calculate margin to release
        margin_to_release = (close_quantity / position.quantity) * position.margin_used
        
        # Release margin and update balance
        if position.competition_id:
            from app.models.competition import CompetitionParticipant
            participant = db.query(CompetitionParticipant).filter(
                CompetitionParticipant.user_id == user_id,
                CompetitionParticipant.competition_id == position.competition_id
            ).first()
            
            if participant:
                # Add back margin + pnl
                participant.current_balance += margin_to_release + realized_pnl
        else:
            WalletService.release_margin(user_id, margin_to_release, realized_pnl, db)
        
        # Update or remove position
        if close_quantity == position.quantity:
            # Full close
            db.delete(position)
            
            # Update user stats
            user = db.query(User).filter(User.id == user_id).first()
            if user and realized_pnl > 0:
                user.winning_trades += 1
        else:
            # Partial close
            position.quantity -= close_quantity
            position.margin_used -= margin_to_release
            
        db.commit()
        db.refresh(trade)
        
        return trade
        
    @staticmethod
    def update_position_prices(user_id: int, symbol: str, current_price: float, db: Session):
        """Update position with current market price and recalculate PnL"""
        
        positions = db.query(Position).filter(
            Position.user_id == user_id,
            Position.symbol == symbol
        ).all()
        
        total_unrealized_pnl = 0.0
        
        for position in positions:
            position.current_price = current_price
            
            # Calculate unrealized PnL
            if position.side == OrderSide.BUY:
                pnl = (current_price - position.entry_price) * position.quantity * position.leverage
            else:  # SELL
                pnl = (position.entry_price - current_price) * position.quantity * position.leverage
                
            position.unrealized_pnl = pnl
            position.unrealized_pnl_percent = (pnl / position.margin_used) * 100
            
            total_unrealized_pnl += pnl
            
            # Check stop loss / take profit
            if position.stop_loss:
                if (position.side == OrderSide.BUY and current_price <= position.stop_loss) or \
                   (position.side == OrderSide.SELL and current_price >= position.stop_loss):
                    # Trigger stop loss
                    TradingEngine.close_position(position.id, user_id, current_price, None, db)
                    continue
                    
            if position.take_profit:
                if (position.side == OrderSide.BUY and current_price >= position.take_profit) or \
                   (position.side == OrderSide.SELL and current_price <= position.take_profit):
                    # Trigger take profit
                    TradingEngine.close_position(position.id, user_id, current_price, None, db)
                    continue
                    
        # Update wallet unrealized PnL (only for non-competition trades)
        non_competition_pnl = sum(p.unrealized_pnl for p in positions if p.competition_id is None)
        
        # Only update wallet if there are non-competition positions involved or if we are sure this is a main wallet update
        # Note: This logic might correct the TOTAL PnL based on this symbol. 
        # But WalletService.update_pnl usually expects the TOTAL PnL for the user across ALL symbols?
        # Checking WalletService.update_pnl implementation... 
        # If it adds to existing, this is fine. If it SETS the PnL, we need to be careful.
        # Assuming for now we just want to update this specific impact, but usually PnL is aggregate.
        # Let's check WalletService.update_pnl later. For now, preventing competition PnL from hitting main wallet.
        
        if non_competition_pnl != 0:
             # This is tricky because update_pnl might expect total PnL. 
             # For safely, let's just NOT update if it's a competition trade for now, or assume this function is called per ticker update.
             pass 
        
        # Better approach: Recalculate global PnL for the user
        all_positions = db.query(Position).filter(
            Position.user_id == user_id, 
            Position.competition_id == None
        ).all()
        total_wallet_pnl = sum(p.unrealized_pnl for p in all_positions)
        WalletService.update_pnl(user_id, total_wallet_pnl, db)
        
        db.commit()
        
    @staticmethod
    def get_open_positions(user_id: int, db: Session) -> List[Position]:
        """Get all open positions for a user"""
        return db.query(Position).filter(Position.user_id == user_id).all()
        
    @staticmethod
    def modify_position(
        position_id: int,
        user_id: int,
        stop_loss: Optional[float],
        take_profit: Optional[float],
        trailing_stop: Optional[float],
        db: Session
    ) -> Position:
        """Modify position risk parameters"""
        
        position = db.query(Position).filter(
            Position.id == position_id,
            Position.user_id == user_id
        ).first()
        
        if not position:
            raise ValueError("Position not found")
            
        if stop_loss is not None:
            position.stop_loss = stop_loss
            
        if take_profit is not None:
            position.take_profit = take_profit
            
        if trailing_stop is not None:
            position.trailing_stop = trailing_stop
            
        db.commit()
        db.refresh(position)
        
        return position
        
    @staticmethod
    def _calculate_liquidation_price(entry_price: float, leverage: float, side: str) -> float:
        """Calculate liquidation price for a position"""
        # Simplified liquidation calculation (90% of margin)
        liquidation_threshold = 0.9
        
        if side == "buy":
            return entry_price * (1 - liquidation_threshold / leverage)
        else:  # sell
            return entry_price * (1 + liquidation_threshold / leverage)
