# 🌊 FloodSense AI — Backend

Kenya Early Flood Warning System  
**Stack:** Python · FastAPI · PostgreSQL · scikit-learn · Africa's Talking SMS

---

## Project Structure

```
floodsense/
├── app/
│   ├── main.py               ← FastAPI app entry point
│   ├── config.py             ← Settings from .env
│   ├── database.py           ← PostgreSQL connection (async)
│   ├── models/
│   │   ├── ward.py           ← Ward table
│   │   ├── sensor_reading.py ← Sensor readings table
│   │   └── alert.py          ← Alerts table
│   ├── schemas/
│   │   └── schemas.py        ← Pydantic request/response models
│   ├── routes/
│   │   ├── wards.py          ← /wards endpoints
│   │   ├── predictions.py    ← /predict endpoints
│   │   └── alerts.py         ← /alerts endpoints
│   └── services/
│       ├── ml_service.py     ← ML model (train + predict)
│       └── alert_service.py  ← Alert creation + SMS dispatch
├── ml/
│   ├── train.py              ← Standalone model training script
│   ├── simulate_sensors.py   ← Sends fake sensor data for testing
│   └── flood_model.pkl       ← Saved model (auto-created on first run)
├── requirements.txt
├── .env.example
└── README.md
```

---

## Quickstart

### 1. Prerequisites

- Python 3.11+
- PostgreSQL running locally (or via Docker)
- Git

### 2. Clone & Setup

```bash
# Clone / unzip the project
cd floodsense

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Create the Database

```bash
# Connect to PostgreSQL and create the database
psql -U postgres
CREATE DATABASE floodsense;
\q
```

### 4. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql+asyncpg://postgres:yourpassword@localhost:5432/floodsense
SECRET_KEY=pick-a-random-string-here
```

### 5. Run the Server

```bash
uvicorn app.main:app --reload
```

On first boot the server will:
1. Create all database tables automatically
2. Train the ML model and save it to `ml/flood_model.pkl`
3. Seed the 6 Kenyan wards into the database

Open: **http://localhost:8000/docs** — interactive API documentation

---

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/wards/` | List all monitored wards |
| POST | `/wards/` | Add a new ward |
| GET | `/wards/summary` | Dashboard overview (latest risk per ward) |
| POST | `/predict/` | One-off flood prediction (no DB save) |
| POST | `/predict/sensor` | Ingest sensor reading + predict + auto-alert |
| GET | `/predict/history/{ward_id}` | Trend data for a ward |
| GET | `/alerts/` | List alerts (filter by ward, acknowledged) |
| PATCH | `/alerts/{id}/acknowledge` | Mark alert as acknowledged |
| GET | `/alerts/stats` | Count of critical/high/moderate alerts |

---

## Testing the API

### Quick prediction test (no DB needed):
```bash
curl -X POST http://localhost:8000/predict/ \
  -H "Content-Type: application/json" \
  -d '{
    "rainfall_mm": 85,
    "river_level_m": 5.5,
    "soil_saturation": 0.9,
    "drainage_capacity": 0.2,
    "urban_cover": 0.6
  }'
```

Expected response:
```json
{
  "flood_probability": 0.8934,
  "risk_label": "CRITICAL",
  "confidence": "HIGH",
  "recommendation": "Issue immediate evacuation order..."
}
```

### Ingest a sensor reading (saves to DB + triggers alert):
```bash
curl -X POST http://localhost:8000/predict/sensor \
  -H "Content-Type: application/json" \
  -d '{
    "ward_id": "W4",
    "rainfall_mm": 90,
    "river_level_m": 6.2,
    "soil_saturation": 0.95,
    "drainage_capacity": 0.15,
    "urban_cover": 0.55,
    "source": "sensor"
  }'
```

### Run the sensor simulator:
```bash
# In a second terminal (server must be running)
python ml/simulate_sensors.py
```

---

## Training with Real Data

When you have real historical flood data, put it in a CSV:

```
rainfall_mm,river_level_m,soil_saturation,drainage_capacity,urban_cover,flooded
45.2,4.1,0.8,0.3,0.5,1
12.0,2.0,0.4,0.7,0.3,0
...
```

Then retrain:
```bash
python ml/train.py --data data/historical_floods.csv
```

Real data sources for Kenya:
- Kenya Meteorological Department: https://www.meteo.go.ke
- Water Resources Authority: https://www.wra.go.ke
- CHIRPS rainfall data: https://www.chc.ucsb.edu/data/chirps

---

## SMS Alerts (Africa's Talking)

1. Sign up at https://africastalking.com
2. Get your API key from the dashboard
3. Add to `.env`:
   ```
   AT_API_KEY=your_key_here
   AT_USERNAME=your_username  # use "sandbox" for testing
   ```

SMS is automatically sent when flood probability crosses 55% (HIGH) or 75% (CRITICAL), with a 2-hour deduplication window to prevent spam.

---

## Connecting to the React Frontend

In your React dashboard, update the API base URL:
```js
const API_BASE = "http://localhost:8000";

// Fetch ward summaries for the dashboard
const res = await fetch(`${API_BASE}/wards/summary`);
const wards = await res.json();

// Send sensor reading
await fetch(`${API_BASE}/predict/sensor`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ ward_id: "W4", rainfall_mm: 80, ... })
});
```

---

## Hackathon Tips

- **Demo mode:** Run `python ml/simulate_sensors.py` to auto-fill the DB with realistic sensor data while you present
- **API docs:** Show judges http://localhost:8000/docs — it auto-generates a full interactive UI
- **Model transparency:** The `/predict/` endpoint returns `features_used` and `confidence` — good for explaining the model to judges
- **Extend it:** Add a `/community/report` endpoint for manual SMS reports from residents
