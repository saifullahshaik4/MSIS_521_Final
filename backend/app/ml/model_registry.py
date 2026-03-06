"""
Model registry — loads, caches and exposes the trained model artifact.

The registry is a singleton that is populated once at API startup.
All prediction routes read from this registry rather than loading
the model file on every request.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Optional

import joblib
from sklearn.pipeline import Pipeline

from app.config import settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)


class ModelRegistry:
    """Singleton container for the trained model pipeline and its metadata."""

    _pipeline: Optional[Pipeline] = None
    _metadata: Optional[dict[str, Any]] = None
    _metrics: Optional[dict[str, Any]] = None

    # ── Load ──────────────────────────────────────────────────────────────────

    @classmethod
    def load(cls) -> None:
        """
        Load the model artifact and metadata from disk.
        Called once at application startup.
        """
        model_path = settings.MODEL_ARTIFACT
        metadata_path = settings.METADATA_ARTIFACT
        metrics_path = settings.METRICS_ARTIFACT

        if not model_path.exists():
            raise FileNotFoundError(
                f"Model artifact not found at {model_path}. "
                "Run the training pipeline first:\n"
                "  python -m app.ml.train"
            )

        logger.info("Loading model from %s", model_path)
        cls._pipeline = joblib.load(model_path)

        if metadata_path.exists():
            cls._metadata = json.loads(metadata_path.read_text())
            logger.info("Model metadata loaded.")
        else:
            logger.warning("metadata JSON not found at %s", metadata_path)
            cls._metadata = {}

        if metrics_path.exists():
            cls._metrics = json.loads(metrics_path.read_text())
            logger.info("Evaluation metrics loaded.")
        else:
            logger.warning("Metrics JSON not found at %s", metrics_path)
            cls._metrics = {}

    # ── Accessors ─────────────────────────────────────────────────────────────

    @classmethod
    def get_pipeline(cls) -> Pipeline:
        if cls._pipeline is None:
            raise RuntimeError("Model not loaded. Call ModelRegistry.load() first.")
        return cls._pipeline

    @classmethod
    def get_metadata(cls) -> dict[str, Any]:
        return cls._metadata or {}

    @classmethod
    def get_metrics(cls) -> dict[str, Any]:
        return cls._metrics or {}

    @classmethod
    def is_loaded(cls) -> bool:
        return cls._pipeline is not None

    @classmethod
    def model_name(cls) -> str:
        return cls.get_metadata().get("model_name", "Unknown")

    @classmethod
    def feature_names(cls) -> list[str]:
        """Return the list of raw input features the model expects."""
        meta = cls.get_metadata()
        return meta.get("all_features", [])

    @classmethod
    def numeric_features(cls) -> list[str]:
        return cls.get_metadata().get("numeric_features", [])

    @classmethod
    def categorical_features(cls) -> list[str]:
        return cls.get_metadata().get("categorical_features", [])
