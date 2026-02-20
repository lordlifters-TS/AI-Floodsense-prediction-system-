import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.ward import Ward
from app.models.sensor_reading import SensorReading
from app.schemas.schemas import PredictRequest, PredictResponse, SensorReadingCreate, SensorReadingResponse
from app.services.ml_service import predictor
from app.services.alert_service import AlertService
from app.config import get_settings
from typing import List

router = APIRouter(prefix="/predict", tags=["Predictions"])
settings = get_settings()


@router.post("/", response_model=PredictResponse)
async def predict(payload: PredictRequest):
    """
    Run flood prediction without saving to DB.
    Use this for quick one-off predictions or testing the model.
    """
    result = predictor.predict(
        rainfall_mm=payload.rainfall_mm,
        river_level_m=payload.river_level_m,
        soil_saturation=payload.soil_saturation,
        drainage_capacity=payload.drainage_capacity,
        urban_cover=payload.urban_cover,
    )
    return PredictResponse(**result)


@router.post("/sensor", response_model=SensorReadingResponse, status_code=201)
async def ingest_sensor_reading(
    payload: SensorReadingCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Ingest a sensor reading, run prediction, save to DB,
    and auto-create an alert if thresholds are crossed.
    """
    # Validate ward exists
    ward = await db.get(Ward, payload.ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail=f"Ward '{payload.ward_id}' not found")

    # Run ML prediction
    ml_result = predictor.predict(
        rainfall_mm=payload.rainfall_mm,
        river_level_m=payload.river_level_m,
        soil_saturation=payload.soil_saturation,
        drainage_capacity=payload.drainage_capacity,
        urban_cover=payload.urban_cover,
    )

    # Save sensor reading with ML result embedded
    reading = SensorReading(
        id=str(uuid.uuid4()),
        ward_id=payload.ward_id,
        rainfall_mm=payload.rainfall_mm,
        river_level_m=payload.river_level_m,
        soil_saturation=payload.soil_saturation,
        drainage_capacity=payload.drainage_capacity,
        urban_cover=payload.urban_cover,
        source=payload.source,
        flood_probability=ml_result["flood_probability"],
        risk_label=ml_result["risk_label"],
    )
    db.add(reading)

    # Auto-trigger alerts based on thresholds
    prob = ml_result["flood_probability"]
    risk = ml_result["risk_label"]

    if prob >= settings.CRITICAL_THRESHOLD or prob >= settings.HIGH_THRESHOLD:
        should_alert = await AlertService.should_create_alert(db, ward.id, risk)
        if should_alert:
            await AlertService.create_alert(db, ward, prob, risk)

    await db.flush()
    return reading


@router.get("/history/{ward_id}", response_model=List[SensorReadingResponse])
async def prediction_history(
    ward_id: str,
    limit: int = 50,
    db: AsyncSession = Depends(get_db)
):
    """Get last N predictions for a ward (used for trend charts)."""
    result = await db.execute(
        select(SensorReading)
        .where(SensorReading.ward_id == ward_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(limit)
    )
    rows = result.scalars().all()
    return list(reversed(rows))  # Return oldest first for charting
