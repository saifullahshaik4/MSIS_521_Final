"""
Standalone report / chart generation script.

Regenerates all presentation charts from the current dataset and
the saved model artifacts.  Can be run independently of the API.

Usage:
    cd backend/
    python scripts/generate_reports.py

Charts are saved to:
    backend/artifacts/reports/
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

# Allow imports from the backend package root
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np

from app.config import settings
from app.core.logging_config import setup_logging, get_logger
from app.ml.data_loader import load_dataset
from app.ml.evaluate import generate_all_charts
from app.ml.feature_engineering import engineer_features

setup_logging()
logger = get_logger("generate_reports")


def main() -> None:
    logger.info("Generating presentation charts...")

    # ── Load raw data ─────────────────────────────────────────────────────────
    csv_path = settings.DATA_DIR / settings.DATASET_FILENAME
    df_raw = load_dataset(csv_path)

    # ── Load model and generate actual-vs-predicted data ─────────────────────
    y_test = np.array([])
    y_pred = np.array([])
    feature_importance_df = None

    model_path = settings.MODEL_ARTIFACT
    fi_path = settings.FEATURE_IMPORTANCE_ARTIFACT

    if model_path.exists():
        import joblib
        import pandas as pd
        from sklearn.model_selection import train_test_split

        pipeline = joblib.load(model_path)
        df = engineer_features(df_raw.copy(), include_date_features=True)
        X = df.drop(columns=[settings.TARGET_COLUMN])
        y = df[settings.TARGET_COLUMN]
        _, X_test, _, y_test_s = train_test_split(
            X, y,
            test_size=settings.TEST_SIZE,
            random_state=settings.RANDOM_STATE,
        )
        y_test = np.array(y_test_s)
        y_pred = pipeline.predict(X_test)
        logger.info("Model loaded; actual vs predicted data prepared.")

        if fi_path.exists():
            feature_importance_df = pd.read_csv(fi_path)
    else:
        logger.warning(
            "Model artifact not found at %s. "
            "Actual-vs-Predicted chart will be skipped.\n"
            "Run:  python -m app.ml.train",
            model_path,
        )

    # ── Generate charts ───────────────────────────────────────────────────────
    saved = generate_all_charts(
        df_raw=df_raw,
        y_test=y_test,
        y_pred=y_pred,
        feature_importance_df=feature_importance_df,
        reports_dir=settings.REPORTS_DIR,
    )

    print(f"\n✅ {len(saved)} charts saved to: {settings.REPORTS_DIR}")
    for path in saved:
        print(f"   {path}")


if __name__ == "__main__":
    main()
