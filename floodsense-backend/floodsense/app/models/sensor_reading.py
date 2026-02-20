from sqlalchemy import Column, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(String, primary_key=True)
    ward_id = Column(String, ForeignKey("wards.id"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    # Sensor inputs (features for the ML model)
    rainfall_mm = Column(Float, nullable=False)        # mm per hour
    river_level_m = Column(Float, nullable=False)      # metres above normal
    soil_saturation = Column(Float, nullable=False)    # 0.0 - 1.0
    drainage_capacity = Column(Float, nullable=False)  # 0.0 - 1.0
    urban_cover = Column(Float, nullable=False)        # 0.0 - 1.0

    # ML output stored alongside raw data
    flood_probability = Column(Float, nullable=True)
    risk_label = Column(String, nullable=True)          # LOW / MODERATE / HIGH / CRITICAL

    # Source of reading
    source = Column(String, default="sensor")          # sensor | manual | simulated

    # Relationship
    ward = relationship("Ward", back_populates="sensor_readings")
