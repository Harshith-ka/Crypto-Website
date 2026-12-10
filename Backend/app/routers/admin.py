from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.trade import Trade
from app.models.position import Position
from app.models.wallet import Wallet
from app.schemas.admin import (
    AdminUserCreate, AdminUserResponse, UserManagement,
    ActivityLogResponse, SystemStats, UserSuspend
)
from app.services.admin_service import AdminService
from app.utils.dependencies import get_current_user

router = APIRouter()


def get_current_admin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Verify current user is an admin"""
    if not AdminService.is_admin(current_user.id, db):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


@router.post("/admins", response_model=AdminUserResponse)
async def create_admin(
    admin_data: AdminUserCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Create a new admin user (super admin only)"""
    admin = AdminService.create_admin(
        user_id=admin_data.user_id,
        role=admin_data.role,
        permissions=admin_data.permissions,
        db=db
    )
    
    return admin


@router.get("/users", response_model=List[UserManagement])
async def get_all_users(
    skip: int = 0,
    limit: int = 100,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get all users with statistics"""
    users = AdminService.get_all_users(db, skip, limit)
    return users


@router.get("/users/{user_id}")
async def get_user_details(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get detailed user information"""
    try:
        details = AdminService.get_user_details(user_id, db)
        return details
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/users/{user_id}/suspend")
async def suspend_user(
    user_id: int,
    suspend_data: UserSuspend,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Suspend a user account"""
    try:
        from app.models.admin import AdminUser
        admin = db.query(AdminUser).filter(AdminUser.user_id == current_admin.id).first()
        
        AdminService.suspend_user(
            user_id=user_id,
            reason=suspend_data.reason,
            duration_days=suspend_data.duration_days or 30,
            admin_id=admin.id,
            db=db
        )
        
        return {"message": "User suspended successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/users/{user_id}/activate")
async def activate_user(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Activate a suspended user"""
    try:
        from app.models.admin import AdminUser
        admin = db.query(AdminUser).filter(AdminUser.user_id == current_admin.id).first()
        
        AdminService.activate_user(user_id, admin.id, db)
        
        return {"message": "User activated successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Delete a user account"""
    try:
        from app.models.admin import AdminUser
        admin = db.query(AdminUser).filter(AdminUser.user_id == current_admin.id).first()
        
        AdminService.delete_user(user_id, admin.id, db)
        
        return {"message": "User deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/stats", response_model=SystemStats)
async def get_system_stats(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get system-wide statistics"""
    stats = AdminService.get_system_stats(db)
    return stats


@router.get("/activity-logs", response_model=List[ActivityLogResponse])
async def get_activity_logs(
    user_id: int = None,
    action: str = None,
    skip: int = 0,
    limit: int = 100,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get activity logs"""
    logs = AdminService.get_activity_logs(db, user_id, action, skip, limit)
    return logs


@router.get("/trades/recent")
async def get_recent_trades(
    limit: int = 50,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Get recent trades across all users"""
    trades = AdminService.get_recent_trades(db, limit)
    
    result = []
    for trade in trades:
        result.append({
            'id': trade.id,
            'user_id': trade.user_id,
            'symbol': trade.symbol,
            'side': trade.side,
            'quantity': trade.quantity,
            'price': trade.price,
            'pnl': trade.pnl,
            'created_at': trade.created_at
        })
    
    return result
