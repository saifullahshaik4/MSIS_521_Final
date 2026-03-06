"""
Model information endpoints — metadata, evaluation, feature importance.

These endpoints support class presentation and model transparency.
"""

from __future__ import annotations

import csv
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.core.schemas import (
    EvaluationResponse,
    FeatureImportanceItem,
    FeatureImportanceResponse,
    ModelInfoResponse,
    ModelMetrics,
)
from app.ml.model_registry import ModelRegistry

router = APIRouter()


def _require_model() -> None:
    if not ModelRegistry.is_loaded():
        raise HTTPException(
            status_code=503,
            detail=(
                "Model not loaded. "
                "Run the training pipeline first: python -m app.ml.train"
            ),
        )


@router.get("/model/info", response_model=ModelInfoResponse, tags=["Model"])
async def model_info() -> ModelInfoResponse:
    """
    Return metadata about the currently loaded model.

    Includes: model type, target variable, features used, training timestamp,
    dataset shape, preprocessing decisions, and business context.
    """
    _require_model()
    meta = ModelRegistry.get_metadata()

    return ModelInfoResponse(
        model_name=meta.get("model_name", "Unknown"),
        target_variable=meta.get("target_variable", "product_sales"),
        features_used=meta.get("all_features", []),
        training_timestamp=meta.get("training_timestamp"),
        dataset_shape=meta.get("dataset_shape"),
        preprocessing_notes=[
            f"Numeric features: {meta.get('preprocessing', {}).get('numeric', 'N/A')}",
            f"Categorical features: {meta.get('preprocessing', {}).get('categorical', 'N/A')}",
            "Unknown categories at inference are silently handled (zeroed by OneHotEncoder).",
            "Missing numeric values imputed with median.",
        ],
        artifact_paths={
            k: str(v) for k, v in meta.get("artifact_paths", {}).items()
        },
        business_context=meta.get(
            "business_context",
            "AI-augmented influencer marketing decision-support backend.",
        ),
    )


@router.get("/model/evaluation", response_model=EvaluationResponse, tags=["Model"])
async def model_evaluation() -> EvaluationResponse:
    """
    Return evaluation metrics for all candidate models.

    Compares LinearRegression, RandomForestRegressor, and
    GradientBoostingRegressor.  Includes performance notes and
    honest caveats about dataset limitations.
    """
    _require_model()
    metrics_data = ModelRegistry.get_metrics()

    if not metrics_data:
        raise HTTPException(
            status_code=404,
            detail="Evaluation metrics not found. Re-run the training pipeline.",
        )

    all_models = [
        ModelMetrics(
            model_name=m["model_name"],
            mae=m["mae"],
            rmse=m["rmse"],
            r2=m["r2"],
        )
        for m in metrics_data.get("all_models", [])
    ]

    return EvaluationResponse(
        best_model=metrics_data.get("best_model", "Unknown"),
        selection_rule=metrics_data.get("selection_rule", "Highest R²"),
        all_models=all_models,
        performance_notes=metrics_data.get("performance_notes", []),
    )


@router.get(
    "/model/feature-importance",
    response_model=FeatureImportanceResponse,
    tags=["Model"],
)
async def feature_importance() -> FeatureImportanceResponse:
    """
    Return ranked feature importance values for the best model.

    Only available for tree-based models (Random Forest, Gradient Boosting).
    Returns a fallback message for Linear Regression.

    Useful for explaining model decisions in a class presentation.
    """
    _require_model()
    model_name = ModelRegistry.model_name()
    fi_path: Path = settings.FEATURE_IMPORTANCE_ARTIFACT

    if not fi_path.exists():
        return FeatureImportanceResponse(
            model_name=model_name,
            supported=False,
            features=[],
            note=(
                "Feature importance file not found. "
                "This may mean the selected model (e.g. LinearRegression) "
                "does not support native feature importances, "
                "or the training pipeline needs to be re-run."
            ),
        )

    features: list[FeatureImportanceItem] = []
    with fi_path.open() as f:
        reader = csv.DictReader(f)
        for row in reader:
            features.append(
                FeatureImportanceItem(
                    feature=row["feature"],
                    importance=float(row["importance"]),
                )
            )

    return FeatureImportanceResponse(
        model_name=model_name,
        supported=True,
        features=features,
        note=(
            "Feature importances from the trained tree-based model. "
            "Higher values indicate stronger influence on product_sales predictions."
        ),
    )
