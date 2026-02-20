"""
Alert Service
─────────────
Handles alert creation, deduplication, and SMS dispatch via Africa's Talking.
"""

import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.models.alert import Alert
from app.models.ward import Ward
from app.config import get_settings

settings = get_settings()


class AlertService:

    @staticmethod
    async def should_create_alert(db: AsyncSession, ward_id: str, risk_level: str) -> bool:
        """
        Avoid duplicate alerts: don't re-alert if a same-level alert
        was already raised in the last 2 hours.
        """
        two_hours_ago = datetime.now(timezone.utc) - timedelta(hours=2)
        result = await db.execute(
            select(Alert).where(
                and_(
                    Alert.ward_id == ward_id,
                    Alert.risk_level == risk_level,
                    Alert.created_at >= two_hours_ago,
                )
            )
        )
        return result.scalars().first() is None

    @staticmethod
    async def create_alert(
        db: AsyncSession,
        ward: Ward,
        flood_probability: float,
        risk_level: str,
    ) -> Alert:
        """Create and persist an alert, then dispatch SMS."""
        message = AlertService._build_message(ward.name, flood_probability, risk_level)

        alert = Alert(
            id=str(uuid.uuid4()),
            ward_id=ward.id,
            risk_level=risk_level,
            flood_probability=flood_probability,
            message=message,
            sms_sent=False,
            sms_recipients=0,
            acknowledged=False,
        )
        db.add(alert)
        await db.flush()  # get the ID without committing

        # Dispatch SMS
        sms_result = await AlertService._send_sms(ward, message)
        alert.sms_sent = sms_result["success"]
        alert.sms_recipients = sms_result["recipients"]

        return alert

    @staticmethod
    def _build_message(ward_name: str, probability: float, risk_level: str) -> str:
        pct = round(probability * 100)
        if risk_level == "CRITICAL":
            return (
                f"🚨 FLOOD ALERT - {ward_name}: {pct}% flood probability in next 6hrs. "
                f"EVACUATE low-lying areas NOW. Move to higher ground. "
                f"Emergency: 0800 723 534"
            )
        if risk_level == "HIGH":
            return (
                f"⚠ FLOOD WARNING - {ward_name}: {pct}% flood probability. "
                f"Prepare to evacuate. Avoid rivers and drainage channels. "
                f"Stay tuned for updates. Emergency: 0800 723 534"
            )
        return (
            f"ℹ FLOOD WATCH - {ward_name}: {pct}% flood probability. "
            f"Monitor conditions and be prepared. Emergency: 0800 723 534"
        )

    @staticmethod
    async def _send_sms(ward: Ward, message: str) -> dict:
        """
        Send SMS via Africa's Talking API.
        In sandbox mode this logs without real delivery.
        Switch AT_USERNAME to your production username to go live.
        """
        if not settings.AT_API_KEY:
            print(f"[SMS SKIPPED — no API key] Would send to {ward.name}: {message}")
            return {"success": False, "recipients": 0}

        try:
            import httpx
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    "https://api.africastalking.com/version1/messaging",
                    headers={
                        "apiKey": settings.AT_API_KEY,
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Accept": "application/json",
                    },
                    data={
                        "username": settings.AT_USERNAME,
                        "to": f"+254700000000",  # Replace with real subscriber list
                        "message": message,
                        "from": settings.AT_SENDER_ID,
                    },
                    timeout=10.0,
                )
                if resp.status_code == 201:
                    data = resp.json()
                    recipients = len(data.get("SMSMessageData", {}).get("Recipients", []))
                    print(f"✅ SMS sent to {ward.name}: {recipients} recipients")
                    return {"success": True, "recipients": recipients}
        except Exception as e:
            print(f"❌ SMS failed for {ward.name}: {e}")

        return {"success": False, "recipients": 0}
