"""
ML training pipeline for the Influencer Matchmaker backend.

Run directly:
    python -m app.ml.train

This script:
  1. Loads the dataset.
  2. Engineers features.
  3. Splits into train/test sets.
  4. Trains multiple candidate models.
  5. Evaluates each model.
  6. Selects the best model.
  7. Saves the model artifact and all metadata/metrics.
  8. Generates presentation charts.

Mirrors the logic from:
  notebooks/influencer_marketing_ml_analysis.ipynb
"""

from __future__ import annotations

import json
import warnings
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

from app.config import settings
from app.core.logging_config import get_logger, setup_logging
from app.ml.data_loader import load_dataset
from app.ml.evaluate import compute_metrics, generate_all_charts, select_best_model
from app.ml.feature_engineering import engineer_features
from app.ml.preprocessing import build_preprocessor, get_feature_names

logger = get_logger(__name__)


# ── Model candidates ──────────────────────────────────────────────────────────

def _build_candidate_models() -> dict:
    return {
        # Ridge is preferred over plain LinearRegression: it is numerically
        # stable with correlated features (date columns, duration overlap)
        # and still interpretable as a linear model.
        "RidgeRegression": Ridge(alpha=1.0),
        "RandomForestRegressor": RandomForestRegressor(
            n_estimators=150,
            random_state=settings.RANDOM_STATE,
            n_jobs=-1,
        ),
        "GradientBoostingRegressor": GradientBoostingRegressor(
            n_estimators=150,
            random_state=settings.RANDOM_STATE,
        ),
    }


# ── Main training function ────────────────────────────────────────────────────

def run_training() -> dict:
    """
    Execute the full training pipeline.

    Returns:
        Dictionary containing model name, metrics and artifact paths.
    """
    setup_logging()
    logger.info("=" * 60)
    logger.info("Influencer Matchmaker — Training Pipeline")
    logger.info("=" * 60)

    # ── 1. Load & engineer features ───────────────────────────────────────────
    csv_path = settings.DATA_DIR / settings.DATASET_FILENAME
    df_raw = load_dataset(csv_path)

    # Date features are disabled: ~41% of rows have unparseable dates,
    # making year/month/day columns near-constant after median imputation
    # (zero variance breaks StandardScaler).  campaign_duration_days already
    # captures the duration signal; re-enable here if the dataset improves.
    df = engineer_features(df_raw.copy(), include_date_features=False)

    # ── 2. Separate target ────────────────────────────────────────────────────
    if settings.TARGET_COLUMN not in df.columns:
        raise ValueError(
            f"Target column '{settings.TARGET_COLUMN}' not found after feature engineering."
        )

    X = df.drop(columns=[settings.TARGET_COLUMN])
    y = df[settings.TARGET_COLUMN]

    categorical_features = X.select_dtypes(include=["object"]).columns.tolist()
    numeric_features = X.select_dtypes(exclude=["object"]).columns.tolist()

    logger.info("Categorical features: %s", categorical_features)
    logger.info("Numeric features: %s", numeric_features)
    logger.info("Target: %s  |  Rows: %d", settings.TARGET_COLUMN, len(y))

    # ── 3. Train/test split ───────────────────────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=settings.TEST_SIZE,
        random_state=settings.RANDOM_STATE,
    )
    logger.info("Train: %d rows  |  Test: %d rows", len(X_train), len(X_test))

    # ── 4. Preprocessor ───────────────────────────────────────────────────────
    preprocessor = build_preprocessor(numeric_features, categorical_features)

    # ── 5. Train candidates ───────────────────────────────────────────────────
    candidate_models = _build_candidate_models()
    all_metrics: list[dict] = []
    trained_pipelines: dict[str, Pipeline] = {}

    for name, model in candidate_models.items():
        logger.info("Training %s ...", name)
        pipeline = Pipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("model", model),
            ]
        )
        # Suppress numpy overflow/divide warnings that can appear during Ridge's
        # internal SVD fitting step.  Predictions remain numerically correct.
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", RuntimeWarning)
            pipeline.fit(X_train, y_train)
            preds = pipeline.predict(X_test)
        metrics = compute_metrics(np.array(y_test), preds, model_name=name)
        all_metrics.append(metrics)
        trained_pipelines[name] = pipeline

    # ── 6. Select best ────────────────────────────────────────────────────────
    best_name = select_best_model(all_metrics)
    best_pipeline = trained_pipelines[best_name]

    # ── 7. Feature importance ─────────────────────────────────────────────────
    feature_importance_df = _extract_feature_importance(
        best_pipeline, numeric_features, categorical_features
    )

    # ── 8. Save artifacts ─────────────────────────────────────────────────────
    settings.ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    # Model
    joblib.dump(best_pipeline, settings.MODEL_ARTIFACT)
    logger.info("Model saved → %s", settings.MODEL_ARTIFACT)

    # Feature importance CSV
    if feature_importance_df is not None:
        feature_importance_df.to_csv(settings.FEATURE_IMPORTANCE_ARTIFACT, index=False)
        logger.info("Feature importance → %s", settings.FEATURE_IMPORTANCE_ARTIFACT)

    # Evaluation metrics JSON
    eval_data = {
        "best_model": best_name,
        "selection_rule": "Highest R²; if all R²≤0, lowest RMSE wins.",
        "all_models": all_metrics,
        "performance_notes": _build_performance_notes(all_metrics, best_name),
    }
    settings.METRICS_ARTIFACT.write_text(json.dumps(eval_data, indent=2))
    logger.info("Metrics saved → %s", settings.METRICS_ARTIFACT)

    # Model metadata JSON
    best_metrics_row = next(m for m in all_metrics if m["model_name"] == best_name)

    metadata = {
        "model_name": best_name,
        "target_variable": settings.TARGET_COLUMN,
        "numeric_features": numeric_features,
        "categorical_features": categorical_features,
        "all_features": numeric_features + categorical_features,
        "training_timestamp": datetime.now(timezone.utc).isoformat(),
        "dataset_shape": {"rows": len(df), "columns": len(df.columns)},
        "train_rows": len(X_train),
        "test_rows": len(X_test),
        "preprocessing": {
            "numeric": "SimpleImputer(strategy='median')",
            "categorical": "SimpleImputer(most_frequent) + OneHotEncoder(handle_unknown='ignore')",
        },
        "best_model_metrics": best_metrics_row,
        "artifact_paths": {
            "model": str(settings.MODEL_ARTIFACT),
            "metrics": str(settings.METRICS_ARTIFACT),
            "feature_importance": str(settings.FEATURE_IMPORTANCE_ARTIFACT),
            "metadata": str(settings.METADATA_ARTIFACT),
        },
        "business_context": (
            "Phase 1 backend: predicts product_sales from structured campaign "
            "metadata (platform, category, campaign type, engagements, reach, "
            "duration). Designed to evolve into a full semantic influencer-brand "
            "matching platform using NLP embeddings and cosine similarity."
        ),
        "caveats": [
            "Dataset contains structured campaign metadata only — no influencer bios or text.",
            "Model performance reflects the signal available in this structured dataset.",
            "Negative or near-zero R² indicates the structured features alone are weakly predictive.",
            "Full NLP semantic matching requires richer text data (Phase 2).",
        ],
    }
    settings.METADATA_ARTIFACT.write_text(json.dumps(metadata, indent=2))
    logger.info("Metadata saved → %s", settings.METADATA_ARTIFACT)

    # ── 9. Best model final predictions (for charts) ──────────────────────────
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        y_pred_best = best_pipeline.predict(X_test)

    # ── 10. Charts ────────────────────────────────────────────────────────────
    try:
        generate_all_charts(
            df_raw=df_raw,
            y_test=np.array(y_test),
            y_pred=y_pred_best,
            feature_importance_df=feature_importance_df,
            reports_dir=settings.REPORTS_DIR,
        )
    except Exception as exc:
        logger.warning("Chart generation failed (non-fatal): %s", exc)

    logger.info("=" * 60)
    logger.info("Training complete.  Best model: %s", best_name)
    logger.info("=" * 60)

    return {
        "best_model": best_name,
        "metrics": best_metrics_row,
        "artifacts": metadata["artifact_paths"],
    }


def _extract_feature_importance(
    pipeline: Pipeline,
    numeric_features: list[str],
    categorical_features: list[str],
) -> pd.DataFrame | None:
    """Extract feature importances from tree-based models."""
    model = pipeline.named_steps["model"]
    if not hasattr(model, "feature_importances_"):
        logger.info("Model does not support feature_importances_; skipping.")
        return None

    preprocessor = pipeline.named_steps["preprocessor"]
    try:
        feature_names = get_feature_names(preprocessor)
    except Exception:
        feature_names = numeric_features + [f"cat_{i}" for i in range(len(model.feature_importances_))]

    importances = model.feature_importances_
    if len(feature_names) != len(importances):
        # Fallback: use index labels
        feature_names = [f"feature_{i}" for i in range(len(importances))]

    df = pd.DataFrame({"feature": feature_names, "importance": importances})
    df = df.sort_values("importance", ascending=False).reset_index(drop=True)
    return df


def _build_performance_notes(all_metrics: list[dict], best_name: str) -> list[str]:
    best = next(m for m in all_metrics if m["model_name"] == best_name)
    notes = [
        f"Best model selected: {best_name}",
        f"  MAE:  {best['mae']:.2f}",
        f"  RMSE: {best['rmse']:.2f}",
        f"  R²:   {best['r2']:.4f}",
    ]
    if best["r2"] < 0:
        notes.append(
            "WARNING: R² is negative, meaning the model performs worse than "
            "predicting the mean. The structured features available in Phase 1 "
            "have limited predictive power for product_sales."
        )
    elif best["r2"] < 0.1:
        notes.append(
            "NOTE: R² is low (<0.10). The model captures very little variance in "
            "product_sales. This is expected for structured-only data without "
            "influencer content/text signals."
        )
    return notes


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    result = run_training()
    print("\n✅ Training complete:")
    print(json.dumps(result, indent=2))
