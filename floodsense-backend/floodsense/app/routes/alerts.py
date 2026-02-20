from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models.alert import Alert
from app.schemas.schemas import AlertResponse, AcknowledgeRequest
from typing import List, Optional

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("/", response_model=List[AlertResponse])
async def list_alerts(
    ward_id: Optional[str] = None,
    acknowledged: Optional[bool] = None,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    query = select(Alert).order_by(desc(Alert.created_at)).limit(limit)
    if ward_id:
        query = query.where(Alert.ward_id == ward_id)
    if acknowledged is not None:
        query = query.where(Alert.acknowledged == acknowledged)
    result = await db.execute(query)
    return result.scalars().all()


@router.patch("/{alert_id}/acknowledge", response_model=AlertResponse)
async def acknowledge_alert(
    alert_id: str,
    body: AcknowledgeRequest,
    db: AsyncSession = Depends(get_db),
):
    alert = await db.get(Alert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    if alert.acknowledged:
        raise HTTPException(status_code=400, detail="Alert already acknowledged")

    alert.acknowledged = True
    alert.acknowledged_at = datetime.now(timezone.utc)
    alert.acknowledged_by = body.acknowledged_by
    return alert


@router.get("/stats")
async def alert_stats(db: AsyncSession = Depends(get_db)):
    """Summary counts for the dashboard header."""
    from sqlalchemy import func
    result = await db.execute(
        select(Alert.risk_level, func.count(Alert.id))
        .where(Alert.acknowledged == False)  # noqa: E712
        .group_by(Alert.risk_level)
    )
    rows = result.all()
    stats = {row[0]: row[1] for row in rows}
    return {
        "critical": stats.get("CRITICAL", 0),
        "high": stats.get("HIGH", 0),
        "moderate": stats.get("MODERATE", 0),
        "total_unacknowledged": sum(stats.values()),
    }
