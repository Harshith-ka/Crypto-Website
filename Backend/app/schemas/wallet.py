from pydantic import BaseModel
from typing import Optional


class WalletResponse(BaseModel):
    id: int
    user_id: int
    balance: Optional[float] = 0.0
    initial_balance: Optional[float] = 100000.0
    paper_money_added: Optional[float] = 0.0
    used_margin: Optional[float] = 0.0
    unrealized_pnl: Optional[float] = 0.0
    realized_pnl: Optional[float] = 0.0
    max_drawdown: Optional[float] = 0.0
    peak_balance: Optional[float] = 100000.0
    currency: Optional[str] = "INR"
    
    class Config:
        from_attributes = True


class AddPaperMoney(BaseModel):
    amount: float


class ResetWallet(BaseModel):
    keep_paper_money: bool = False
