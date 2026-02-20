#!/usr/bin/env python3
"""
Retrain the FloodSense ML model.

Usage:
    python ml/train.py                        # Train with synthetic data
    python ml/train.py --data path/to/data.csv  # Train with real historical CSV

CSV must have columns:
    rainfall_mm, river_level_m, soil_saturation, drainage_capacity, urban_cover, flooded
    (flooded = 1 if flood occurred, 0 if not)
"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from app.services.ml_service import train_model

import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score

MODEL_PATH = Path(__file__).parent / "flood_model.pkl"
FEATURE_COLS = ["rainfall_mm", "river_level_m", "soil_saturation", "drainage_capacity", "urban_cover"]


def train_from_csv(csv_path: str):
    df = pd.read_csv(csv_path)

    missing = [c for c in FEATURE_COLS + ["flooded"] if c not in df.columns]
    if missing:
        print(f"❌ CSV missing columns: {missing}")
        sys.exit(1)

    df = df.dropna(subset=FEATURE_COLS + ["flooded"])
    print(f"📊 Loaded {len(df)} rows from {csv_path}")

    X = df[FEATURE_COLS]
    y = df["flooded"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", GradientBoostingClassifier(n_estimators=150, learning_rate=0.08, max_depth=4, random_state=42))
    ])

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]
    auc = roc_auc_score(y_test, y_prob)

    print(f"\n✅ AUC-ROC: {auc:.4f}")
    print(classification_report(y_test, y_pred, target_names=["No Flood", "Flood"]))

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)
    print(f"💾 Model saved → {MODEL_PATH}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=str, help="Path to historical CSV file")
    args = parser.parse_args()

    if args.data:
        train_from_csv(args.data)
    else:
        print("🔁 No CSV provided — training with synthetic data...")
        train_model(save=True)
