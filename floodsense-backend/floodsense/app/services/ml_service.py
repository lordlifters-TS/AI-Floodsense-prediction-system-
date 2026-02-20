"""
FloodSense ML Service
─────────────────────
Uses a Logistic Regression model trained on synthetic + historical flood data.
In production, replace the synthetic dataset with real data from:
  - Kenya Meteorological Department
  - Water Resources Authority (WRA)
  - Community SMS reports

Model is saved to ml/flood_model.pkl and loaded at startup.
"""

import os
import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

MODEL_PATH = Path(__file__).parent.parent.parent / "ml" / "flood_model.pkl"
FEATURE_COLS = ["rainfall_mm", "river_level_m", "soil_saturation", "drainage_capacity", "urban_cover"]


# ── Data Generation (replace with real historical CSVs in production) ─────────

def generate_training_data(n_samples: int = 5000) -> pd.DataFrame:
    """
    Generates synthetic training data that mimics Kenyan flood patterns.
    Replace this with pd.read_csv("historical_floods.csv") when you have real data.
    """
    np.random.seed(42)

    rows = []
    for _ in range(n_samples):
        rainfall = np.random.exponential(scale=25)             # mm/hour, right-skewed
        river_level = np.random.normal(loc=3.0, scale=1.8)
        soil_sat = np.random.beta(a=2, b=2)
        drainage = np.random.beta(a=3, b=1.5)
        urban = np.random.uniform(0.1, 0.9)

        # Ground truth flood label based on domain rules
        # (mimics what a hydrologist would label)
        flood_score = (
            0.035 * rainfall
            + 0.18 * max(river_level, 0)
            + 0.25 * soil_sat
            - 0.22 * drainage
            + 0.15 * urban
            - 2.1
        )
        prob = 1 / (1 + np.exp(-flood_score))
        flooded = int(np.random.random() < prob)

        rows.append({
            "rainfall_mm": max(0, rainfall),
            "river_level_m": max(0, river_level),
            "soil_saturation": np.clip(soil_sat, 0, 1),
            "drainage_capacity": np.clip(drainage, 0, 1),
            "urban_cover": np.clip(urban, 0, 1),
            "flooded": flooded,
        })

    return pd.DataFrame(rows)


# ── Model Training ────────────────────────────────────────────────────────────

def train_model(save: bool = True) -> Pipeline:
    """Train the flood prediction model and optionally save it."""
    print("📊 Generating training data...")
    df = generate_training_data(n_samples=8000)

    X = df[FEATURE_COLS]
    y = df["flooded"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Pipeline: StandardScaler → Gradient Boosting (better than plain logistic for non-linear patterns)
    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", GradientBoostingClassifier(
            n_estimators=150,
            learning_rate=0.08,
            max_depth=4,
            random_state=42
        ))
    ])

    print("🤖 Training model...")
    pipeline.fit(X_train, y_train)

    # Evaluate
    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]
    auc = roc_auc_score(y_test, y_prob)

    print(f"\n✅ Model trained. AUC-ROC: {auc:.4f}")
    print(classification_report(y_test, y_pred, target_names=["No Flood", "Flood"]))

    if save:
        MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(pipeline, MODEL_PATH)
        print(f"💾 Model saved → {MODEL_PATH}")

    return pipeline


# ── Prediction Service ────────────────────────────────────────────────────────

class FloodPredictor:
    _instance = None
    _pipeline: Pipeline = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def load(self):
        """Load model from disk; train fresh if not found."""
        if MODEL_PATH.exists():
            self._pipeline = joblib.load(MODEL_PATH)
            print(f"✅ Flood model loaded from {MODEL_PATH}")
        else:
            print("⚠️  No saved model found — training fresh model...")
            self._pipeline = train_model(save=True)

    def predict(self, rainfall_mm: float, river_level_m: float,
                soil_saturation: float, drainage_capacity: float,
                urban_cover: float) -> dict:
        """Run prediction and return structured result."""
        if self._pipeline is None:
            raise RuntimeError("Model not loaded. Call load() first.")

        features = np.array([[
            rainfall_mm, river_level_m,
            soil_saturation, drainage_capacity, urban_cover
        ]])

        proba = self._pipeline.predict_proba(features)[0][1]
        proba = float(np.clip(proba, 0.01, 0.99))

        risk_label, recommendation = self._get_label(proba)

        return {
            "flood_probability": round(proba, 4),
            "risk_label": risk_label,
            "confidence": self._confidence_band(proba),
            "recommendation": recommendation,
            "features_used": {
                "rainfall_mm": rainfall_mm,
                "river_level_m": river_level_m,
                "soil_saturation": soil_saturation,
                "drainage_capacity": drainage_capacity,
                "urban_cover": urban_cover,
            }
        }

    @staticmethod
    def _get_label(p: float) -> tuple[str, str]:
        if p >= 0.75:
            return "CRITICAL", "Issue immediate evacuation order. Notify emergency responders. Deploy transport."
        if p >= 0.55:
            return "HIGH", "Issue public warning. Prepare evacuation routes. Alert hospitals and shelters."
        if p >= 0.35:
            return "MODERATE", "Activate enhanced monitoring. Inspect drainage systems. Brief response teams."
        return "LOW", "Continue standard monitoring. Log readings. No immediate action required."

    @staticmethod
    def _confidence_band(p: float) -> str:
        # Probabilities near 0.5 are inherently uncertain
        distance = abs(p - 0.5)
        if distance > 0.35:
            return "HIGH"
        if distance > 0.15:
            return "MODERATE"
        return "LOW"


# Singleton
predictor = FloodPredictor()
