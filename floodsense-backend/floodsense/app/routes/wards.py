from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.ward import Ward
from app.models.sensor_reading import SensorReading
from app.models.alert import Alert
from app.schemas.schemas import WardCreate, WardResponse, WardSummary
from typing import List

router = APIRouter(prefix="/wards", tags=["Wards"])


@router.get("/", response_model=List[WardResponse])
async def list_wards(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Ward).order_by(Ward.name))
    return result.scalars().all()


@router.post("/", response_model=WardResponse, status_code=201)
async def create_ward(ward_in: WardCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.get(Ward, ward_in.id)
    if existing:
        raise HTTPException(status_code=409, detail=f"Ward {ward_in.id} already exists")
    ward = Ward(**ward_in.model_dump())
    db.add(ward)
    return ward


@router.get("/summary", response_model=List[WardSummary])
async def ward_summary(db: AsyncSession = Depends(get_db)):
    """Dashboard overview: latest risk + unacknowledged alerts per ward."""
    wards_result = await db.execute(select(Ward))
    wards = wards_result.scalars().all()

    summaries = []
    for ward in wards:
        # Latest sensor reading
        latest = await db.execute(
            select(SensorReading)
            .where(SensorReading.ward_id == ward.id)
            .order_by(SensorReading.timestamp.desc())
            .limit(1)
        )
        reading = latest.scalars().first()

        # Count unacknowledged alerts
        alert_count = await db.execute(
            select(func.count(Alert.id)).where(
                Alert.ward_id == ward.id,
                Alert.acknowledged == False,  # noqa: E712
            )
        )

        summaries.append(WardSummary(
            ward_id=ward.id,
            ward_name=ward.name,
            county=ward.county,
            latest_probability=reading.flood_probability if reading else None,
            risk_label=reading.risk_label if reading else None,
            latest_reading_at=reading.timestamp if reading else None,
            unacknowledged_alerts=alert_count.scalar() or 0,
        ))

    return summaries


@router.get("/{ward_id}", response_model=WardResponse)
async def get_ward(ward_id: str, db: AsyncSession = Depends(get_db)):
    ward = await db.get(Ward, ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")
    return ward


@router.delete("/{ward_id}", status_code=204)
async def delete_ward(ward_id: str, db: AsyncSession = Depends(get_db)):
    ward = await db.get(Ward, ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")
    await db.delete(ward)
