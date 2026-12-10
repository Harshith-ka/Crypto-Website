from sqlalchemy.orm import Session
from app.models.alert import Alert, Notification, AlertType, AlertStatus
from typing import List, Dict
from datetime import datetime


class AlertService:
    """Service for managing alerts and notifications"""
    
    @staticmethod
    def create_alert(
        user_id: int,
        symbol: str,
        alert_type: str,
        target_price: float = None,
        price_change_percent: float = None,
        rsi_threshold: float = None,
        volume_multiplier: float = None,
        message: str = None,
        is_recurring: bool = False,
        expires_at: datetime = None,
        db: Session = None
    ) -> Alert:
        """Create a new alert"""
        
        alert = Alert(
            user_id=user_id,
            symbol=symbol,
            alert_type=AlertType(alert_type),
            target_price=target_price,
            price_change_percent=price_change_percent,
            rsi_threshold=rsi_threshold,
            volume_multiplier=volume_multiplier,
            message=message,
            is_recurring=is_recurring,
            expires_at=expires_at
        )
        
        db.add(alert)
        db.commit()
        db.refresh(alert)
        
        return alert
    
    @staticmethod
    def check_price_alerts(symbol: str, current_price: float, db: Session):
        """Check and trigger price alerts"""
        
        # Get active price alerts for this symbol
        alerts = db.query(Alert).filter(
            Alert.symbol == symbol,
            Alert.status == AlertStatus.ACTIVE,
            Alert.alert_type.in_([AlertType.PRICE_ABOVE, AlertType.PRICE_BELOW])
        ).all()
        
        for alert in alerts:
            triggered = False
            
            if alert.alert_type == AlertType.PRICE_ABOVE and current_price >= alert.target_price:
                triggered = True
                title = f"{symbol} Price Alert"
                message = f"{symbol} has reached ${current_price:.2f} (target: ${alert.target_price:.2f})"
                
            elif alert.alert_type == AlertType.PRICE_BELOW and current_price <= alert.target_price:
                triggered = True
                title = f"{symbol} Price Alert"
                message = f"{symbol} has dropped to ${current_price:.2f} (target: ${alert.target_price:.2f})"
            
            if triggered:
                AlertService.trigger_alert(alert, title, message, db)
    
    @staticmethod
    def trigger_alert(alert: Alert, title: str, message: str, db: Session):
        """Trigger an alert and create notification"""
        
        # Update alert status
        if not alert.is_recurring:
            alert.status = AlertStatus.TRIGGERED
        alert.triggered_at = datetime.utcnow()
        
        # Create notification
        notification = Notification(
            user_id=alert.user_id,
            alert_id=alert.id,
            title=title,
            message=message,
            notification_type="alert"
        )
        
        db.add(notification)
        db.commit()
    
    @staticmethod
    def get_user_alerts(user_id: int, status: str = None, db: Session = None) -> List[Alert]:
        """Get user's alerts"""
        
        query = db.query(Alert).filter(Alert.user_id == user_id)
        
        if status:
            query = query.filter(Alert.status == AlertStatus(status))
        
        return query.order_by(Alert.created_at.desc()).all()
    
    @staticmethod
    def get_user_notifications(user_id: int, unread_only: bool = False, db: Session = None) -> List[Notification]:
        """Get user's notifications"""
        
        query = db.query(Notification).filter(Notification.user_id == user_id)
        
        if unread_only:
            query = query.filter(Notification.is_read == False)
        
        return query.order_by(Notification.created_at.desc()).all()
    
    @staticmethod
    def mark_notification_read(notification_id: int, user_id: int, db: Session):
        """Mark notification as read"""
        
        notification = db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == user_id
        ).first()
        
        if notification:
            notification.is_read = True
            notification.read_at = datetime.utcnow()
            db.commit()
    
    @staticmethod
    def mark_all_read(user_id: int, db: Session):
        """Mark all notifications as read"""
        
        db.query(Notification).filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        ).update({
            'is_read': True,
            'read_at': datetime.utcnow()
        })
        
        db.commit()
    
    @staticmethod
    def delete_alert(alert_id: int, user_id: int, db: Session):
        """Delete an alert"""
        
        alert = db.query(Alert).filter(
            Alert.id == alert_id,
            Alert.user_id == user_id
        ).first()
        
        if alert:
            alert.status = AlertStatus.CANCELLED
            db.commit()
    
    @staticmethod
    def cleanup_expired_alerts(db: Session):
        """Clean up expired alerts"""
        
        now = datetime.utcnow()
        
        db.query(Alert).filter(
            Alert.status == AlertStatus.ACTIVE,
            Alert.expires_at != None,
            Alert.expires_at < now
        ).update({'status': AlertStatus.EXPIRED})
        
        db.commit()
