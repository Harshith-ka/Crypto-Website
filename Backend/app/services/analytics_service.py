from sqlalchemy.orm import Session
from app.models.user import User
from app.models.wallet import Wallet
from app.models.trade import Trade, TradeStatus
from app.models.position import Position
from typing import List, Dict
from datetime import datetime, timedelta
import statistics


class AnalyticsService:
    """Service for calculating portfolio analytics and performance metrics"""
    
    @staticmethod
    def calculate_performance_metrics(user_id: int, db: Session) -> Dict:
        """Calculate comprehensive performance metrics"""
        
        # Get all closed trades
        trades = db.query(Trade).filter(
            Trade.user_id == user_id,
            Trade.status == TradeStatus.CLOSED
        ).all()
        
        if not trades:
            return {
                'total_trades': 0,
                'winning_trades': 0,
                'losing_trades': 0,
                'win_rate': 0.0,
                'total_pnl': 0.0,
                'total_return_percent': 0.0,
                'avg_win': 0.0,
                'avg_loss': 0.0,
                'profit_factor': 0.0,
                'max_drawdown': 0.0,
                'max_drawdown_percent': 0.0,
                'sharpe_ratio': None,
                'sortino_ratio': None
            }
        
        # Basic stats
        total_trades = len(trades)
        winning_trades = [t for t in trades if t.realized_pnl and t.realized_pnl > 0]
        losing_trades = [t for t in trades if t.realized_pnl and t.realized_pnl <= 0]
        
        total_wins = len(winning_trades)
        total_losses = len(losing_trades)
        win_rate = (total_wins / total_trades * 100) if total_trades > 0 else 0.0
        
        # PnL calculations
        total_pnl = sum(t.realized_pnl or 0 for t in trades)
        total_win_amount = sum(t.realized_pnl for t in winning_trades)
        total_loss_amount = abs(sum(t.realized_pnl for t in losing_trades))
        
        avg_win = total_win_amount / total_wins if total_wins > 0 else 0.0
        avg_loss = total_loss_amount / total_losses if total_losses > 0 else 0.0
        
        # Profit factor
        profit_factor = total_win_amount / total_loss_amount if total_loss_amount > 0 else 0.0
        
        # Get wallet for return calculation
        wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
        initial_balance = wallet.initial_balance if wallet else 10000.0
        total_return_percent = (total_pnl / initial_balance * 100) if initial_balance > 0 else 0.0
        
        # Calculate drawdown
        max_drawdown, max_drawdown_percent = AnalyticsService._calculate_drawdown(trades, initial_balance)
        
        # Calculate Sharpe ratio
        sharpe_ratio = AnalyticsService._calculate_sharpe_ratio(trades)
        
        # Calculate Sortino ratio
        sortino_ratio = AnalyticsService._calculate_sortino_ratio(trades)
        
        return {
            'total_trades': total_trades,
            'winning_trades': total_wins,
            'losing_trades': total_losses,
            'win_rate': round(win_rate, 2),
            'total_pnl': round(total_pnl, 2),
            'total_return_percent': round(total_return_percent, 2),
            'avg_win': round(avg_win, 2),
            'avg_loss': round(avg_loss, 2),
            'profit_factor': round(profit_factor, 2),
            'max_drawdown': round(max_drawdown, 2),
            'max_drawdown_percent': round(max_drawdown_percent, 2),
            'sharpe_ratio': round(sharpe_ratio, 2) if sharpe_ratio else None,
            'sortino_ratio': round(sortino_ratio, 2) if sortino_ratio else None
        }
    
    @staticmethod
    def _calculate_drawdown(trades: List[Trade], initial_balance: float) -> tuple:
        """Calculate maximum drawdown"""
        if not trades:
            return 0.0, 0.0
            
        # Sort trades by close time
        sorted_trades = sorted(trades, key=lambda t: t.closed_at or datetime.utcnow())
        
        balance = initial_balance
        peak_balance = initial_balance
        max_drawdown = 0.0
        
        for trade in sorted_trades:
            balance += (trade.realized_pnl or 0)
            
            if balance > peak_balance:
                peak_balance = balance
            
            drawdown = peak_balance - balance
            if drawdown > max_drawdown:
                max_drawdown = drawdown
        
        max_drawdown_percent = (max_drawdown / peak_balance * 100) if peak_balance > 0 else 0.0
        
        return max_drawdown, max_drawdown_percent
    
    @staticmethod
    def _calculate_sharpe_ratio(trades: List[Trade], risk_free_rate: float = 0.02) -> float:
        """Calculate Sharpe ratio (annualized)"""
        if len(trades) < 2:
            return None
            
        returns = [t.realized_pnl or 0 for t in trades]
        
        avg_return = statistics.mean(returns)
        std_return = statistics.stdev(returns)
        
        if std_return == 0:
            return None
        
        # Annualize (assuming daily returns)
        sharpe = (avg_return - risk_free_rate / 365) / std_return * (365 ** 0.5)
        
        return sharpe
    
    @staticmethod
    def _calculate_sortino_ratio(trades: List[Trade], risk_free_rate: float = 0.02) -> float:
        """Calculate Sortino ratio (annualized)"""
        if len(trades) < 2:
            return None
            
        returns = [t.realized_pnl or 0 for t in trades]
        downside_returns = [r for r in returns if r < 0]
        
        if not downside_returns:
            return None
        
        avg_return = statistics.mean(returns)
        downside_std = statistics.stdev(downside_returns)
        
        if downside_std == 0:
            return None
        
        # Annualize
        sortino = (avg_return - risk_free_rate / 365) / downside_std * (365 ** 0.5)
        
        return sortino
    
    @staticmethod
    def get_equity_curve(user_id: int, db: Session) -> List[Dict]:
        """Generate equity curve data"""
        
        wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
        initial_balance = wallet.initial_balance if wallet else 10000.0
        
        trades = db.query(Trade).filter(
            Trade.user_id == user_id,
            Trade.status == TradeStatus.CLOSED
        ).order_by(Trade.closed_at).all()
        
        equity_curve = [{
            'timestamp': datetime.utcnow().isoformat(),
            'balance': initial_balance,
            'pnl': 0.0
        }]
        
        balance = initial_balance
        
        for trade in trades:
            balance += (trade.realized_pnl or 0)
            equity_curve.append({
                'timestamp': trade.closed_at.isoformat() if trade.closed_at else datetime.utcnow().isoformat(),
                'balance': round(balance, 2),
                'pnl': round(trade.realized_pnl or 0, 2)
            })
        
        return equity_curve
    
    @staticmethod
    def get_symbol_stats(user_id: int, db: Session) -> List[Dict]:
        """Get trading statistics by symbol"""
        
        trades = db.query(Trade).filter(
            Trade.user_id == user_id,
            Trade.status == TradeStatus.CLOSED
        ).all()
        
        # Group by symbol
        symbol_data = {}
        
        for trade in trades:
            symbol = trade.symbol
            if symbol not in symbol_data:
                symbol_data[symbol] = {
                    'symbol': symbol,
                    'total_trades': 0,
                    'winning_trades': 0,
                    'total_pnl': 0.0
                }
            
            symbol_data[symbol]['total_trades'] += 1
            if trade.realized_pnl and trade.realized_pnl > 0:
                symbol_data[symbol]['winning_trades'] += 1
            symbol_data[symbol]['total_pnl'] += (trade.realized_pnl or 0)
        
        # Calculate win rates and sort by total PnL
        stats = []
        for data in symbol_data.values():
            data['win_rate'] = (data['winning_trades'] / data['total_trades'] * 100) if data['total_trades'] > 0 else 0.0
            data['total_pnl'] = round(data['total_pnl'], 2)
            data['win_rate'] = round(data['win_rate'], 2)
            stats.append(data)
        
        # Sort by total PnL descending
        stats.sort(key=lambda x: x['total_pnl'], reverse=True)
        
        return stats[:10]  # Top 10 symbols
    
    @staticmethod
    def get_portfolio_summary(user_id: int, db: Session) -> Dict:
        """Get complete portfolio summary"""
        
        wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
        
        if not wallet:
            return None
        
        # Get open positions count
        open_positions = db.query(Position).filter(Position.user_id == user_id).count()
        
        # Get performance metrics
        metrics = AnalyticsService.calculate_performance_metrics(user_id, db)
        
        # Get equity curve
        equity_curve = AnalyticsService.get_equity_curve(user_id, db)
        
        # Get symbol stats
        top_symbols = AnalyticsService.get_symbol_stats(user_id, db)
        
        return {
            'current_balance': round(wallet.available_balance, 2),
            'initial_balance': round(wallet.initial_balance, 2),
            'total_return': round(wallet.realized_pnl, 2),
            'total_return_percent': round((wallet.realized_pnl / wallet.initial_balance * 100) if wallet.initial_balance > 0 else 0, 2),
            'open_positions': open_positions,
            'total_margin_used': round(wallet.used_margin, 2),
            'unrealized_pnl': round(wallet.unrealized_pnl, 2),
            'realized_pnl': round(wallet.realized_pnl, 2),
            'metrics': metrics,
            'equity_curve': equity_curve,
            'top_symbols': top_symbols
        }
