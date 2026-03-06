"""
Prediction service — orchestrates inference for single and batch requests.

Acts as the business-logic layer between API routes and the ML inference
layer. Keeps routes thin and testable.
"""

from __future__ import annotations

import warnings
from typing import Any

from app.core.logging_config import get_logger
from app.core.schemas import CampaignInput, PredictionOutput
from app.ml.inference import build_inference_dataframe
from app.ml.model_registry import ModelRegistry

logger = get_logger(__name__)

# Disclaimers appended to every prediction response
PREDICTION_NOTES = [
    "Prediction is based on historical structured campaign data (Phase 1 backend).",
    "Current backend does not yet perform semantic influencer-content matching.",
    "Model performance may be limited; treat predictions as directional estimates.",
    "For campaign planning, combine this output with expert domain knowledge.",
]


def predict_single(campaign: CampaignInput) -> PredictionOutput:
    """
    Run inference for a single campaign input.

    Args:
        campaign: Validated Pydantic CampaignInput.

    Returns:
        PredictionOutput with predicted product_sales and metadata.
    """
    pipeline = ModelRegistry.get_pipeline()
    model_name = ModelRegistry.model_name()

    campaign_dict = campaign.model_dump()
    df = build_inference_dataframe(campaign_dict)

    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        prediction = pipeline.predict(df)[0]
    prediction = float(round(prediction, 2))

    feature_summary: dict[str, Any] = {
        k: v for k, v in campaign_dict.items() if v is not None
    }

    logger.info(
        "Prediction: %.2f  |  platform=%s  category=%s  type=%s",
        prediction,
        campaign.platform,
        campaign.influencer_category,
        campaign.campaign_type,
    )

    return PredictionOutput(
        predicted_product_sales=prediction,
        model_name=model_name,
        target="product_sales",
        feature_summary=feature_summary,
        notes=PREDICTION_NOTES,
    )


def predict_batch(campaigns: list[CampaignInput]) -> list[PredictionOutput]:
    """
    Run inference for a list of campaign inputs.

    Builds a single multi-row DataFrame for efficiency.

    Args:
        campaigns: List of validated CampaignInput objects.

    Returns:
        List of PredictionOutput objects in the same order.
    """
    pipeline = ModelRegistry.get_pipeline()
    model_name = ModelRegistry.model_name()

    import pandas as pd
    frames = [build_inference_dataframe(c.model_dump()) for c in campaigns]
    batch_df = pd.concat(frames, ignore_index=True)

    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        predictions = pipeline.predict(batch_df)

    results = []
    for campaign, pred in zip(campaigns, predictions):
        campaign_dict = campaign.model_dump()
        results.append(
            PredictionOutput(
                predicted_product_sales=float(round(pred, 2)),
                model_name=model_name,
                target="product_sales",
                feature_summary={k: v for k, v in campaign_dict.items() if v is not None},
                notes=PREDICTION_NOTES,
            )
        )

    logger.info("Batch prediction: %d campaigns processed.", len(results))
    return results
