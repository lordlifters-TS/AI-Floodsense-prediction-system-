from sqlalchemy import Column, String, Float, Integer, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Ward(Base):
    __tablename__ = "wards"

    id = Column(String, primary_key=True)             # e.g. "W1"
    name = Column(String, nullable=False)             # e.g. "Budalang'i"
    county = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    population = Column(Integer, default=0)
    base_risk = Column(Float, default=0.5)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    sensor_readings = relationship("SensorReading", back_populates="ward", cascade="all, delete")
    alerts = relationship("Alert", back_populates="ward", cascade="all, delete")
