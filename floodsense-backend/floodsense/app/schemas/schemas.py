from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ── Ward Schemas ─────────────────────────────────────────────────────────────

class WardCreate(BaseModel):
    id: str
    name: str
    county: str
    latitude: float
    longitude: float
    population: int = 0
    base_risk: float = Field(default=0.5, ge=0.0, le=1.0)


class WardResponse(WardCreate):
    created_at: datetime

    class Config:
        from_attributes = True


# ── Sensor Reading Schemas ────────────────────────────────────────────────────

class SensorReadingCreate(BaseModel):
    ward_id: str
    rainfall_mm: float = Field(..., ge=0, description="Rainfall in mm per hour")
    river_level_m: float = Field(..., ge=0, description="River level in metres")
    soil_saturation: float = Field(..., ge=0.0, le=1.0, description="0=dry, 1=fully saturated")
    drainage_capacity: float = Field(..., ge=0.0, le=1.0, description="0=blocked, 1=full capacity")
    urban_cover: float = Field(..., ge=0.0, le=1.0, description="Fraction of urban/concrete surface")
    source: str = "sensor"


class SensorReadingResponse(BaseModel):
    id: str
    ward_id: str
    timestamp: datetime
    rainfall_mm: float
    river_level_m: float
    soil_saturation: float
    drainage_capacity: float
    urban_cover: float
    flood_probability: Optional[float]
    risk_label: Optional[str]
    source: str

    class Config:
        from_attributes = True


# ── Prediction Schemas ────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    rainfall_mm: float = Field(..., ge=0)
    river_level_m: float = Field(..., ge=0)
    soil_saturation: float = Field(..., ge=0.0, le=1.0)
    drainage_capacity: float = Field(..., ge=0.0, le=1.0)
    urban_cover: float = Field(..., ge=0.0, le=1.0)


class PredictResponse(BaseModel):
    flood_probability: float
    risk_label: str
    confidence: str
    recommendation: str
    features_used: dict


# ── Alert Schemas ─────────────────────────────────────────────────────────────

class AlertResponse(BaseModel):
    id: str
    ward_id: str
    created_at: datetime
    risk_level: str
    flood_probability: float
    message: str
    sms_sent: bool
    sms_recipients: int
    acknowledged: bool

    class Config:
        from_attributes = True


class AcknowledgeRequest(BaseModel):
    acknowledged_by: str


# ── Summary Schema ────────────────────────────────────────────────────────────

class WardSummary(BaseModel):
    ward_id: str
    ward_name: str
    county: str
    latest_probability: Optional[float]
    risk_label: Optional[str]
    latest_reading_at: Optional[datetime]
    unacknowledged_alerts: int
