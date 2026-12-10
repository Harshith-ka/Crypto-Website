from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.schemas.alert import AlertCreate, AlertUpdate, AlertResponse, NotificationResponse
from app.services.alert_service import AlertService
from app.utils.dependencies import get_current_user

router = APIRouter()


@router.post("", response_model=AlertResponse)
async def create_alert(
    alert: AlertCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new alert"""
    
    created_alert = AlertService.create_alert(
        user_id=current_user.id,
        symbol=alert.symbol,
        alert_type=alert.alert_type,
        target_price=alert.target_price,
        price_change_percent=alert.price_change_percent,
        rsi_threshold=alert.rsi_threshold,
        volume_multiplier=alert.volume_multiplier,
        message=alert.message,
        is_recurring=alert.is_recurring,
        expires_at=alert.expires_at,
        db=db
    )
    
    return created_alert


@router.get("", response_model=List[AlertResponse])
async def get_alerts(
    status: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's alerts"""
    
    alerts = AlertService.get_user_alerts(current_user.id, status, db)
    return alerts


@router.patch("/{alert_id}", response_model=AlertResponse)
async def update_alert(
    alert_id: int,
    alert_update: AlertUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an alert"""
    
    from app.models.alert import Alert, AlertStatus
    
    alert = db.query(Alert).filter(
        Alert.id == alert_id,
        Alert.user_id == current_user.id
    ).first()
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    if alert_update.status:
        alert.status = AlertStatus(alert_update.status)
    
    if alert_update.is_recurring is not None:
        alert.is_recurring = alert_update.is_recurring
    
    db.commit()
    db.refresh(alert)
    
    return alert


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an alert"""
    
    AlertService.delete_alert(alert_id, current_user.id, db)
    
    return {"message": "Alert deleted successfully"}


@router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(
    unread_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's notifications"""
    
    notifications = AlertService.get_user_notifications(current_user.id, unread_only, db)
    return notifications


@router.post("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark notification as read"""
    
    AlertService.mark_notification_read(notification_id, current_user.id, db)
    
    return {"message": "Notification marked as read"}


@router.post("/notifications/mark-all-read")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all notifications as read"""
    
    AlertService.mark_all_read(current_user.id, db)
    
    return {"message": "All notifications marked as read"}
