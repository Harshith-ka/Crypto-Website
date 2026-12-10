from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.wallet import WalletResponse, AddPaperMoney, ResetWallet
from app.services.wallet_service import WalletService
from app.utils.dependencies import get_current_user

router = APIRouter()


@router.get("/", response_model=WalletResponse)
async def get_wallet(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's wallet"""
    wallet = WalletService.get_wallet(current_user.id, db)
    return wallet


@router.post("/paper-money", response_model=WalletResponse)
async def add_paper_money(
    data: AddPaperMoney,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add paper trading money to wallet"""
    try:
        wallet = WalletService.add_paper_money(current_user.id, data.amount, db)
        return wallet
    except ValueError as e:
        print(f"Error adding paper money: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/reset", response_model=WalletResponse)
async def reset_wallet(
    data: ResetWallet,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Reset wallet to initial state"""
    wallet = WalletService.reset_wallet(current_user.id, data.keep_paper_money, db)
    return wallet


@router.get("/balance")
async def get_balance(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get wallet balance summary"""
    from app.config import settings
    
    wallet = WalletService.get_wallet(current_user.id, db)
    
    available_balance = wallet.balance - wallet.used_margin
    total_equity = wallet.balance + wallet.unrealized_pnl
    remaining_paper_money_limit = settings.MAX_PAPER_MONEY - wallet.paper_money_added
    
    return {
        "balance": wallet.balance,
        "available_balance": available_balance,
        "used_margin": wallet.used_margin,
        "total_equity": total_equity,
        "unrealized_pnl": wallet.unrealized_pnl,
        "realized_pnl": wallet.realized_pnl,
        "paper_money_added": wallet.paper_money_added,
        "max_paper_money_limit": settings.MAX_PAPER_MONEY,
        "remaining_paper_money_limit": max(0, remaining_paper_money_limit),
        "currency": wallet.currency
    }
