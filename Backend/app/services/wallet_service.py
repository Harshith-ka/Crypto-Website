from sqlalchemy.orm import Session
from app.models.wallet import Wallet
from app.models.user import User
from app.config import settings


class WalletService:
    """Service for wallet operations including paper trading"""
    
    @staticmethod
    def get_wallet(user_id: int, db: Session) -> Wallet:
        """Get user's wallet"""
        wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
        if not wallet:
            # Create wallet if doesn't exist
            wallet = Wallet(
                user_id=user_id,
                balance=settings.INITIAL_BALANCE,
                initial_balance=settings.INITIAL_BALANCE,
                peak_balance=settings.INITIAL_BALANCE,
                currency=settings.CURRENCY
            )
            db.add(wallet)
            db.commit()
            db.refresh(wallet)
        return wallet
    
    @staticmethod
    def add_paper_money(user_id: int, amount: float, db: Session) -> Wallet:
        """Add paper trading money to wallet (max ₹10 lakhs total like StockGro)"""
        if amount <= 0:
            raise ValueError("Amount must be positive")
        
        wallet = WalletService.get_wallet(user_id, db)
        
        # Check if adding this amount would exceed the maximum limit
        new_total_paper_money = wallet.paper_money_added + amount
        
        if new_total_paper_money > settings.MAX_PAPER_MONEY:
            remaining_limit = settings.MAX_PAPER_MONEY - wallet.paper_money_added
            
            if remaining_limit <= 0:
                raise ValueError(
                    f"Maximum virtual money limit reached (₹{settings.MAX_PAPER_MONEY:,.0f}). "
                    f"You have already added ₹{wallet.paper_money_added:,.0f}."
                )
            else:
                raise ValueError(
                    f"Cannot add ₹{amount:,.0f}. Maximum limit is ₹{settings.MAX_PAPER_MONEY:,.0f}. "
                    f"You have already added ₹{wallet.paper_money_added:,.0f}. "
                    f"You can add up to ₹{remaining_limit:,.0f} more."
                )
        
        wallet.balance += amount
        wallet.paper_money_added += amount
        
        # Update peak balance if needed
        total_value = wallet.balance + wallet.unrealized_pnl
        if total_value > wallet.peak_balance:
            wallet.peak_balance = total_value
        
        db.commit()
        db.refresh(wallet)
        return wallet
    
    @staticmethod
    def reset_wallet(user_id: int, keep_paper_money: bool, db: Session) -> Wallet:
        """Reset wallet to initial state"""
        wallet = WalletService.get_wallet(user_id, db)
        
        if keep_paper_money:
            # Reset to initial + all paper money added
            wallet.balance = settings.INITIAL_BALANCE + wallet.paper_money_added
            wallet.initial_balance = settings.INITIAL_BALANCE + wallet.paper_money_added
        else:
            # Complete reset
            wallet.balance = settings.INITIAL_BALANCE
            wallet.initial_balance = settings.INITIAL_BALANCE
            wallet.paper_money_added = 0.0
        
        wallet.used_margin = 0.0
        wallet.unrealized_pnl = 0.0
        wallet.realized_pnl = 0.0
        wallet.max_drawdown = 0.0
        wallet.peak_balance = wallet.balance
        
        db.commit()
        db.refresh(wallet)
        return wallet
    
    @staticmethod
    def update_pnl(user_id: int, unrealized_pnl: float, db: Session) -> Wallet:
        """Update unrealized PnL"""
        wallet = WalletService.get_wallet(user_id, db)
        wallet.unrealized_pnl = unrealized_pnl
        
        # Calculate total equity
        total_equity = wallet.balance + unrealized_pnl
        
        # Update peak balance
        if total_equity > wallet.peak_balance:
            wallet.peak_balance = total_equity
        
        # Calculate drawdown
        if wallet.peak_balance > 0:
            current_drawdown = ((wallet.peak_balance - total_equity) / wallet.peak_balance) * 100
            if current_drawdown > wallet.max_drawdown:
                wallet.max_drawdown = current_drawdown
        
        db.commit()
        db.refresh(wallet)
        return wallet
    
    @staticmethod
    def check_margin_available(user_id: int, required_margin: float, db: Session) -> bool:
        """Check if user has enough available margin"""
        wallet = WalletService.get_wallet(user_id, db)
        available_balance = wallet.balance - wallet.used_margin
        return available_balance >= required_margin
    
    @staticmethod
    def allocate_margin(user_id: int, margin: float, db: Session) -> Wallet:
        """Allocate margin for a position"""
        wallet = WalletService.get_wallet(user_id, db)
        
        if not WalletService.check_margin_available(user_id, margin, db):
            raise ValueError("Insufficient margin available")
        
        wallet.used_margin += margin
        db.commit()
        db.refresh(wallet)
        return wallet
    
    @staticmethod
    def release_margin(user_id: int, margin: float, realized_pnl: float, db: Session) -> Wallet:
        """Release margin and update balance with realized PnL"""
        wallet = WalletService.get_wallet(user_id, db)
        wallet.used_margin -= margin
        wallet.balance += realized_pnl
        wallet.realized_pnl += realized_pnl
        
        # Update user's total profit
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.total_profit += realized_pnl
        
        db.commit()
        db.refresh(wallet)
        return wallet
