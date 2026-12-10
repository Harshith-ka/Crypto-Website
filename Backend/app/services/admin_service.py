from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.admin import AdminUser, ActivityLog, SystemSettings
from app.models.user import User
from app.models.trade import Trade
from app.models.position import Position
from app.models.wallet import Wallet
from app.models.strategy import Strategy
from app.models.competition import Competition
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import json


class AdminService:
    """Service for admin operations"""
    
    @staticmethod
    def is_admin(user_id: int, db: Session) -> bool:
        """Check if user is an admin"""
        admin = db.query(AdminUser).filter(AdminUser.user_id == user_id).first()
        return admin is not None
    
    @staticmethod
    def create_admin(user_id: int, role: str, permissions: List[str], db: Session) -> AdminUser:
        """Create an admin user"""
        admin = AdminUser(
            user_id=user_id,
            role=role,
            permissions=json.dumps(permissions) if permissions else None
        )
        
        db.add(admin)
        db.commit()
        db.refresh(admin)
        
        return admin
    
    @staticmethod
    def log_activity(
        action: str,
        user_id: int = None,
        admin_id: int = None,
        resource_type: str = None,
        resource_id: int = None,
        details: Dict = None,
        ip_address: str = None,
        db: Session = None
    ):
        """Log user/admin activity"""
        log = ActivityLog(
            user_id=user_id,
            admin_id=admin_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=json.dumps(details) if details else None,
            ip_address=ip_address
        )
        
        db.add(log)
        db.commit()
    
    @staticmethod
    def get_all_users(db: Session, skip: int = 0, limit: int = 100) -> List[Dict]:
        """Get all users with statistics"""
        users = db.query(User).offset(skip).limit(limit).all()
        
        result = []
        for user in users:
            # Get user statistics
            total_trades = db.query(func.count(Trade.id)).filter(Trade.user_id == user.id).scalar()
            total_pnl = db.query(func.sum(Trade.pnl)).filter(Trade.user_id == user.id).scalar() or 0
            
            result.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'is_active': user.is_active,
                'created_at': user.created_at,
                'total_trades': total_trades,
                'total_pnl': round(total_pnl, 2)
            })
        
        return result
    
    @staticmethod
    def suspend_user(user_id: int, reason: str, duration_days: int, admin_id: int, db: Session):
        """Suspend a user account"""
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise ValueError("User not found")
        
        user.is_active = False
        
        # Log the suspension
        AdminService.log_activity(
            action="user_suspend",
            user_id=user_id,
            admin_id=admin_id,
            details={
                'reason': reason,
                'duration_days': duration_days
            },
            db=db
        )
        
        db.commit()
    
    @staticmethod
    def activate_user(user_id: int, admin_id: int, db: Session):
        """Activate a suspended user"""
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise ValueError("User not found")
        
        user.is_active = True
        
        AdminService.log_activity(
            action="user_activate",
            user_id=user_id,
            admin_id=admin_id,
            db=db
        )
        
        db.commit()
    
    @staticmethod
    def get_system_stats(db: Session) -> Dict:
        """Get system-wide statistics"""
        
        # User stats
        total_users = db.query(func.count(User.id)).scalar()
        active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar()
        
        # Trading stats
        total_trades = db.query(func.count(Trade.id)).scalar()
        total_volume = db.query(func.sum(Trade.quantity * Trade.price)).scalar() or 0
        
        # Strategy stats
        active_strategies = db.query(func.count(Strategy.id)).filter(
            Strategy.is_active == True
        ).scalar()
        
        # Competition stats
        active_competitions = db.query(func.count(Competition.id)).filter(
            Competition.status == 'active'
        ).scalar()
        
        return {
            'total_users': total_users,
            'active_users': active_users,
            'total_trades': total_trades,
            'total_volume': round(total_volume, 2),
            'active_strategies': active_strategies,
            'active_competitions': active_competitions
        }
    
    @staticmethod
    def get_activity_logs(
        db: Session,
        user_id: int = None,
        action: str = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[ActivityLog]:
        """Get activity logs with filters"""
        query = db.query(ActivityLog)
        
        if user_id:
            query = query.filter(ActivityLog.user_id == user_id)
        
        if action:
            query = query.filter(ActivityLog.action == action)
        
        return query.order_by(desc(ActivityLog.created_at)).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_recent_trades(db: Session, limit: int = 50) -> List[Trade]:
        """Get recent trades across all users"""
        return db.query(Trade).order_by(desc(Trade.created_at)).limit(limit).all()
    
    @staticmethod
    def delete_user(user_id: int, admin_id: int, db: Session):
        """Delete a user account (soft delete)"""
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise ValueError("User not found")
        
        # Soft delete by deactivating
        user.is_active = False
        
        AdminService.log_activity(
            action="user_delete",
            user_id=user_id,
            admin_id=admin_id,
            db=db
        )
        
        db.commit()
    
    @staticmethod
    def get_user_details(user_id: int, db: Session) -> Dict:
        """Get detailed user information"""
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise ValueError("User not found")
        
        # Get user statistics
        total_trades = db.query(func.count(Trade.id)).filter(Trade.user_id == user_id).scalar()
        winning_trades = db.query(func.count(Trade.id)).filter(
            Trade.user_id == user_id,
            Trade.pnl > 0
        ).scalar()
        total_pnl = db.query(func.sum(Trade.pnl)).filter(Trade.user_id == user_id).scalar() or 0
        
        # Get active positions
        active_positions = db.query(func.count(Position.id)).filter(
            Position.user_id == user_id,
            Position.status == 'open'
        ).scalar()
        
        # Get strategies
        total_strategies = db.query(func.count(Strategy.id)).filter(
            Strategy.user_id == user_id
        ).scalar()
        
        return {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_active': user.is_active,
            'created_at': user.created_at,
            'total_trades': total_trades,
            'winning_trades': winning_trades,
            'win_rate': round((winning_trades / total_trades * 100) if total_trades > 0 else 0, 2),
            'total_pnl': round(total_pnl, 2),
            'active_positions': active_positions,
            'total_strategies': total_strategies
        }
