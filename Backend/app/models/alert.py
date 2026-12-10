from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Enum as SQLEnum
from sqlalchemy.sql import func
from app.database import Base
import enum


class AlertType(str, enum.Enum):
    PRICE = "price"
    INDICATOR = "indicator"
    STRATEGY = "strategy"
    MARGIN = "margin"


class AlertCondition(str, enum.Enum):
    ABOVE = "above"
    BELOW = "below"
    CROSSES_ABOVE = "crosses_above"
    CROSSES_BELOW = "crosses_below"



class AlertStatus(str, enum.Enum):
    ACTIVE = "active"
    TRIGGERED = "triggered"
    DISABLED = "disabled"


class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Alert configuration
    alert_type = Column(SQLEnum(AlertType), nullable=False)
    symbol = Column(String, nullable=False)
    condition = Column(SQLEnum(AlertCondition), nullable=False)
    target_value = Column(Float, nullable=False)
    
    # Indicator-specific (optional)
    indicator_name = Column(String, nullable=True)
    
    # Status
    # Using both status enum and booleans for backward compatibility/ease of use
    status = Column(SQLEnum(AlertStatus), default=AlertStatus.ACTIVE)
    is_active = Column(Boolean, default=True)
    is_triggered = Column(Boolean, default=False)
    
    # Metadata
    message = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    triggered_at = Column(DateTime(timezone=True), nullable=True)


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    notification_type = Column(String, default="system")
    
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
