from sqlalchemy.orm import Session
from app.models.competition import Competition, CompetitionParticipant, Leaderboard, CompetitionStatus, CompetitionType
from app.models.user import User
from app.services.analytics_service import AnalyticsService
from typing import List, Dict
from datetime import datetime, timedelta
import json


class CompetitionService:
    """Service for managing competitions and leaderboards"""
    
    @staticmethod
    def create_competition(
        name: str,
        description: str,
        competition_type: str,
        start_date: datetime,
        end_date: datetime,
        initial_balance: float,
        max_leverage: int,
        allowed_symbols: List[str],
        prize_pool: float,
        db: Session
    ) -> Competition:
        """Create a new competition"""
        
        competition = Competition(
            name=name,
            description=description,
            competition_type=CompetitionType(competition_type),
            start_date=start_date,
            end_date=end_date,
            initial_balance=initial_balance,
            max_leverage=max_leverage,
            allowed_symbols=json.dumps(allowed_symbols) if allowed_symbols else None,
            prize_pool=prize_pool,
            status=CompetitionStatus.UPCOMING if start_date > datetime.utcnow() else CompetitionStatus.ACTIVE
        )
        
        db.add(competition)
        db.commit()
        db.refresh(competition)
        
        return competition
    
    @staticmethod
    def join_competition(user_id: int, competition_id: int, db: Session) -> CompetitionParticipant:
        """Join a competition"""
        
        # Check if already joined
        existing = db.query(CompetitionParticipant).filter(
            CompetitionParticipant.user_id == user_id,
            CompetitionParticipant.competition_id == competition_id
        ).first()
        
        if existing:
            return existing
        
        competition = db.query(Competition).filter(Competition.id == competition_id).first()
        
        if not competition:
            raise ValueError("Competition not found")
        
        if competition.status == CompetitionStatus.COMPLETED:
            raise ValueError("Competition has ended")
        
        participant = CompetitionParticipant(
            competition_id=competition_id,
            user_id=user_id,
            starting_balance=competition.initial_balance,
            current_balance=competition.initial_balance
        )
        
        db.add(participant)
        db.commit()
        db.refresh(participant)
        
        return participant
    
    @staticmethod
    def update_participant_stats(user_id: int, competition_id: int, db: Session):
        """Update participant statistics"""
        
        participant = db.query(CompetitionParticipant).filter(
            CompetitionParticipant.user_id == user_id,
            CompetitionParticipant.competition_id == competition_id
        ).first()
        
        if not participant:
            return
        
        # Get user's performance metrics
        metrics = AnalyticsService.calculate_performance_metrics(user_id, db)
        
        # Update participant stats
        participant.total_trades = metrics['total_trades']
        participant.winning_trades = metrics['winning_trades']
        participant.win_rate = metrics['win_rate']
        participant.max_drawdown = metrics['max_drawdown']
        participant.sharpe_ratio = metrics['sharpe_ratio']
        
        # Calculate current balance and return
        # (In a real implementation, this would be from a separate competition wallet)
        participant.total_return = metrics['total_pnl']
        participant.total_return_percent = metrics['total_return_percent']
        participant.current_balance = participant.starting_balance + participant.total_return
        
        db.commit()
    
    @staticmethod
    def calculate_rankings(competition_id: int, db: Session):
        """Calculate and update rankings for a competition"""
        
        participants = db.query(CompetitionParticipant).filter(
            CompetitionParticipant.competition_id == competition_id
        ).order_by(CompetitionParticipant.total_return_percent.desc()).all()
        
        for rank, participant in enumerate(participants, start=1):
            participant.rank = rank
        
        db.commit()
    
    @staticmethod
    def get_competition_leaderboard(competition_id: int, db: Session) -> List[Dict]:
        """Get leaderboard for a specific competition"""
        
        participants = db.query(CompetitionParticipant, User).join(
            User, CompetitionParticipant.user_id == User.id
        ).filter(
            CompetitionParticipant.competition_id == competition_id
        ).order_by(CompetitionParticipant.rank).all()
        
        leaderboard = []
        for participant, user in participants:
            leaderboard.append({
                'id': participant.id,
                'user_id': user.id,
                'username': user.username,
                'current_balance': round(participant.current_balance, 2),
                'total_return': round(participant.total_return, 2),
                'total_return_percent': round(participant.total_return_percent, 2),
                'total_trades': participant.total_trades,
                'win_rate': round(participant.win_rate, 2),
                'max_drawdown': round(participant.max_drawdown, 2),
                'sharpe_ratio': round(participant.sharpe_ratio, 2) if participant.sharpe_ratio else None,
                'rank': participant.rank
            })
        
        return leaderboard
    
    @staticmethod
    def get_global_leaderboard(period: str, db: Session, limit: int = 100) -> List[Dict]:
        """Get global leaderboard"""
        
        # For simplicity, using the leaderboard table
        # In production, this would aggregate from competition results
        
        query = db.query(Leaderboard, User).join(
            User, Leaderboard.user_id == User.id
        )
        
        if period == "weekly":
            query = query.order_by(Leaderboard.weekly_rank)
        elif period == "monthly":
            query = query.order_by(Leaderboard.monthly_rank)
        else:  # all_time
            query = query.order_by(Leaderboard.global_rank)
        
        results = query.limit(limit).all()
        
        leaderboard = []
        for lb, user in results:
            leaderboard.append({
                'user_id': user.id,
                'username': user.username,
                'total_return_percent': round(lb.total_return_percent, 2),
                'total_trades': lb.total_trades,
                'win_rate': round(lb.win_rate, 2),
                'global_rank': lb.global_rank,
                'competitions_won': lb.competitions_won
            })
        
        return leaderboard
    
    @staticmethod
    def update_global_leaderboard(db: Session):
        """Update global leaderboard rankings"""
        
        # Get all users with their stats
        users = db.query(User).all()
        
        for user in users:
            metrics = AnalyticsService.calculate_performance_metrics(user.id, db)
            
            # Update or create leaderboard entry
            leaderboard = db.query(Leaderboard).filter(
                Leaderboard.user_id == user.id
            ).first()
            
            if not leaderboard:
                leaderboard = Leaderboard(user_id=user.id)
                db.add(leaderboard)
            
            leaderboard.total_return = metrics['total_pnl']
            leaderboard.total_return_percent = metrics['total_return_percent']
            leaderboard.total_trades = metrics['total_trades']
            leaderboard.win_rate = metrics['win_rate']
        
        db.commit()
        
        # Calculate rankings
        entries = db.query(Leaderboard).order_by(
            Leaderboard.total_return_percent.desc()
        ).all()
        
        for rank, entry in enumerate(entries, start=1):
            entry.global_rank = rank
        
        db.commit()
    
    @staticmethod
    def get_active_competitions(db: Session) -> List[Competition]:
        """Get all active competitions"""
        
        now = datetime.utcnow()
        
        # Update statuses
        competitions = db.query(Competition).all()
        for comp in competitions:
            if comp.start_date <= now <= comp.end_date:
                comp.status = CompetitionStatus.ACTIVE
            elif now > comp.end_date:
                comp.status = CompetitionStatus.COMPLETED
            else:
                comp.status = CompetitionStatus.UPCOMING
        
        db.commit()
        
        # Return active competitions
        return db.query(Competition).filter(
            Competition.status == CompetitionStatus.ACTIVE
        ).all()
    
    @staticmethod
    def create_weekly_competition(db: Session) -> Competition:
        """Create a new weekly competition"""
        
        now = datetime.utcnow()
        start_date = now
        end_date = now + timedelta(days=7)
        
        week_number = now.isocalendar()[1]
        
        return CompetitionService.create_competition(
            name=f"Weekly Challenge - Week {week_number}",
            description="Compete with traders worldwide in this week's challenge!",
            competition_type="weekly",
            start_date=start_date,
            end_date=end_date,
            initial_balance=10000.0,
            max_leverage=10,
            allowed_symbols=["BTCUSDT", "ETHUSDT", "BNBUSDT", "ADAUSDT", "SOLUSDT"],
            prize_pool=1000.0,
            db=db
        )
