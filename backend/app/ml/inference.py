"""
Inference helpers — convert API input into model-ready DataFrames.

Handles:
  - Building a single-row DataFrame from a CampaignInput.
  - Aligning columns with the training feature set.
  - Extracting date features for inference rows.
"""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from app.core.logging_config import get_logger
from app.ml.feature_engineering import extract_date_features_from_input
from app.ml.model_registry import ModelRegistry

logger = get_logger(__name__)


def build_inference_dataframe(campaign_dict: dict[str, Any]) -> pd.DataFrame:
    """
    Convert a single campaign dictionary (from a CampaignInput) into a
    DataFrame whose columns match the training feature set exactly.

    Args:
        campaign_dict: Raw dict from the validated Pydantic input model.

    Returns:
        Single-row DataFrame ready for pipeline.predict().
    """
    # Retrieve expected feature lists from registry
    numeric_features = ModelRegistry.numeric_features()
    categorical_features = ModelRegistry.categorical_features()
    all_features = numeric_features + categorical_features

    # Start with the raw campaign fields
    row: dict[str, Any] = {
        "platform": campaign_dict.get("platform"),
        "influencer_category": campaign_dict.get("influencer_category"),
        "campaign_type": campaign_dict.get("campaign_type"),
        "engagements": campaign_dict.get("engagements"),
        "estimated_reach": campaign_dict.get("estimated_reach"),
        "campaign_duration_days": campaign_dict.get("campaign_duration_days"),
    }

    # Extract date features if the model was trained with them
    date_features = extract_date_features_from_input(
        start_date_str=campaign_dict.get("start_date"),
        end_date_str=campaign_dict.get("end_date"),
    )

    # Only include date features that are part of the trained feature set
    for feat, val in date_features.items():
        if feat in all_features:
            row[feat] = val

    # Build DataFrame and align to expected column order
    df = pd.DataFrame([row])

    # Add any missing columns as NaN (the pipeline imputer handles these)
    for col in all_features:
        if col not in df.columns:
            df[col] = np.nan
            logger.debug("Feature '%s' missing from input; set to NaN for imputation.", col)

    # Restrict to only training features in correct order
    df = df[all_features]

    return df
