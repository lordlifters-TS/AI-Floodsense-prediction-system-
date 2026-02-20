from sqlalchemy import Column, String, Float, DateTime, Boolean, ForeignKey, Text, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String, primary_key=True)
    ward_id = Column(String, ForeignKey("wards.id"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    risk_level = Column(String, nullable=False)          # CRITICAL | HIGH | MODERATE
    flood_probability = Column(Float, nullable=False)
    message = Column(Text, nullable=False)

    # Delivery tracking
    sms_sent = Column(Boolean, default=False)
    sms_recipients = Column(Integer, default=0)
    acknowledged = Column(Boolean, default=False)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    acknowledged_by = Column(String, nullable=True)

    # Relationship
    ward = relationship("Ward", back_populates="alerts")