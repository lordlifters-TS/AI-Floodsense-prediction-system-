#!/usr/bin/env python3
"""
Simulate sensor data being sent to the API.
Run this while the server is running to populate the DB with realistic data.

Usage:
    python ml/simulate_sensors.py
"""

import asyncio
import httpx
import random
import math

API_URL = "http://localhost:8000"
WARDS = ["W1", "W2", "W3", "W4", "W5", "W6"]
BASE_RISKS = {"W1": 0.72, "W2": 0.65, "W3": 0.58, "W4": 0.80, "W5": 0.60, "W6": 0.55}


def generate_reading(ward_id: str, tick: int) -> dict:
    base = BASE_RISKS[ward_id]
    sin_val = math.sin(tick * 0.08 + base * 10)
    noise = lambda: (random.random() - 0.5) * 0.1  # noqa: E731

    return {
        "ward_id": ward_id,
        "rainfall_mm": max(0, 40 + sin_val * 30 + base * 20 + random.random() * 15),
        "river_level_m": max(0.5, 3.5 + sin_val * 2.5 + base * 1.5 + noise()),
        "soil_saturation": min(1.0, max(0.0, 0.55 + sin_val * 0.3 + base * 0.2 + noise())),
        "drainage_capacity": min(1.0, max(0.1, 0.7 - base * 0.3 + noise())),
        "urban_cover": 0.3 + base * 0.2,
        "source": "simulated",
    }


async def run():
    print(f"🌊 Starting sensor simulation → {API_URL}")
    tick = 0
    async with httpx.AsyncClient(base_url=API_URL, timeout=10.0) as client:
        while True:
            for ward_id in WARDS:
                payload = generate_reading(ward_id, tick)
                try:
                    resp = await client.post("/predict/sensor", json=payload)
                    if resp.status_code == 201:
                        data = resp.json()
                        prob = data.get("flood_probability", 0)
                        label = data.get("risk_label", "?")
                        print(f"  [{ward_id}] {label:8s} {prob:.1%}  rain={payload['rainfall_mm']:.1f}mm  river={payload['river_level_m']:.2f}m")
                    else:
                        print(f"  [{ward_id}] Error {resp.status_code}: {resp.text[:80]}")
                except httpx.ConnectError:
                    print("❌ Cannot connect to server. Is it running? (uvicorn app.main:app --reload)")
                    await asyncio.sleep(5)
                    break

            tick += 1
            await asyncio.sleep(3)  # Send every 3 seconds


if __name__ == "__main__":
    asyncio.run(run())
