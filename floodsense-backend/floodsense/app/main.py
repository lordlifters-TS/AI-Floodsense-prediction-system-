from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.services.ml_service import predictor
from app.routes import wards, predictions, alerts


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Runs once on startup and shutdown."""
    # ── Startup ──
    print("🌊 FloodSense AI starting up...")
    await init_db()           # Create DB tables
    predictor.load()          # Load or train ML model
    await seed_wards()        # Insert default Kenyan wards if empty
    print("✅ FloodSense AI ready.")
    yield
    # ── Shutdown ──
    print("👋 FloodSense AI shutting down.")


app = FastAPI(
    title="FloodSense AI",
    description="Kenya Early Flood Warning System — ML-powered flood prediction API",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow your React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(wards.router)
app.include_router(predictions.router)
app.include_router(alerts.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "FloodSense AI",
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}


# ── Default Ward Seeder ───────────────────────────────────────────────────────

async def seed_wards():
    """Insert the 6 monitored Kenyan wards on first run."""
    from app.database import AsyncSessionLocal
    from app.models.ward import Ward
    from sqlalchemy import select

    default_wards = [
        {"id": "W1", "name": "Budalang'i", "county": "Busia", "latitude": 0.13, "longitude": 34.06, "population": 45000, "base_risk": 0.72},
        {"id": "W2", "name": "Kano Plains", "county": "Kisumu", "latitude": -0.07, "longitude": 34.87, "population": 38000, "base_risk": 0.65},
        {"id": "W3", "name": "Tana Delta", "county": "Tana River", "latitude": -2.53, "longitude": 40.12, "population": 29000, "base_risk": 0.58},
        {"id": "W4", "name": "Nyando", "county": "Kisumu", "latitude": -0.25, "longitude": 35.02, "population": 52000, "base_risk": 0.80},
        {"id": "W5", "name": "Bunyala", "county": "Busia", "latitude": 0.22, "longitude": 34.01, "population": 31000, "base_risk": 0.60},
        {"id": "W6", "name": "Sio Port", "county": "Busia", "latitude": 0.28, "longitude": 33.98, "population": 18000, "base_risk": 0.55},
    ]

    async with AsyncSessionLocal() as db:
        for w in default_wards:
            existing = await db.get(Ward, w["id"])
            if not existing:
                db.add(Ward(**w))
        await db.commit()
    print("🗺 Wards seeded.")
