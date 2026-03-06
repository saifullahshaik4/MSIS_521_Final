"""
Pytest configuration and shared fixtures.

Patches ModelRegistry so tests can run without a trained model on disk.
"""

from __future__ import annotations

from unittest.mock import MagicMock, patch

import numpy as np
import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="session")
def mock_pipeline():
    """A scikit-learn pipeline mock that always predicts 1500.0."""
    pipeline = MagicMock()
    pipeline.predict.return_value = np.array([1500.0])
    return pipeline


@pytest.fixture(scope="session")
def mock_metadata():
    return {
        "model_name": "RandomForestRegressor",
        "target_variable": "product_sales",
        "numeric_features": [
            "engagements", "estimated_reach", "campaign_duration_days",
            "start_year", "start_month", "start_day", "start_dayofweek",
            "end_year", "end_month", "end_day", "end_dayofweek",
            "calculated_duration",
        ],
        "categorical_features": ["platform", "influencer_category", "campaign_type"],
        "all_features": [
            "engagements", "estimated_reach", "campaign_duration_days",
            "start_year", "start_month", "start_day", "start_dayofweek",
            "end_year", "end_month", "end_day", "end_dayofweek",
            "calculated_duration",
            "platform", "influencer_category", "campaign_type",
        ],
        "training_timestamp": "2026-03-06T00:00:00+00:00",
        "dataset_shape": {"rows": 150000, "columns": 10},
        "preprocessing": {
            "numeric": "SimpleImputer(strategy='median')",
            "categorical": "SimpleImputer(most_frequent) + OneHotEncoder(handle_unknown='ignore')",
        },
        "best_model_metrics": {"model_name": "RandomForestRegressor", "mae": 300.0, "rmse": 450.0, "r2": 0.05},
        "artifact_paths": {},
        "business_context": "Test context.",
        "caveats": [],
    }


@pytest.fixture(scope="session")
def mock_metrics():
    return {
        "best_model": "RandomForestRegressor",
        "selection_rule": "Highest R²",
        "all_models": [
            {"model_name": "LinearRegression", "mae": 400.0, "rmse": 600.0, "r2": -0.01},
            {"model_name": "RandomForestRegressor", "mae": 300.0, "rmse": 450.0, "r2": 0.05},
            {"model_name": "GradientBoostingRegressor", "mae": 320.0, "rmse": 480.0, "r2": 0.03},
        ],
        "performance_notes": ["Best model: RandomForestRegressor"],
    }


@pytest.fixture(scope="session")
def client(mock_pipeline, mock_metadata, mock_metrics):
    """TestClient with ModelRegistry fully mocked."""
    from app.ml.model_registry import ModelRegistry

    with (
        patch.object(ModelRegistry, "_pipeline", mock_pipeline),
        patch.object(ModelRegistry, "_metadata", mock_metadata),
        patch.object(ModelRegistry, "_metrics", mock_metrics),
    ):
        from app.main import app
        with TestClient(app) as c:
            yield c
