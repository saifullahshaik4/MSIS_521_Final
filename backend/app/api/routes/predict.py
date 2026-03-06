"""
Prediction endpoints — single and batch campaign outcome prediction.
"""

from fastapi import APIRouter, HTTPException

from app.core.schemas import (
    BatchCampaignInput,
    BatchPredictionOutput,
    CampaignInput,
    PredictionOutput,
)
from app.ml.model_registry import ModelRegistry
from app.services.prediction_service import predict_batch, predict_single

router = APIRouter()


def _require_model() -> None:
    if not ModelRegistry.is_loaded():
        raise HTTPException(
            status_code=503,
            detail=(
                "Model is not loaded. "
                "Run the training pipeline first: python -m app.ml.train"
            ),
        )


@router.post("/predict", response_model=PredictionOutput, tags=["Prediction"])
async def predict(campaign: CampaignInput) -> PredictionOutput:
    """
    Predict product_sales for a single influencer campaign.

    Accepts structured campaign attributes and returns the model's
    predicted product sales along with contextual notes.

    **Example request:**
    ```json
    {
        "platform": "Instagram",
        "influencer_category": "Fashion",
        "campaign_type": "Sponsored Post",
        "engagements": 25000,
        "estimated_reach": 120000,
        "campaign_duration_days": 14,
        "start_date": "2022-03-10",
        "end_date": "2022-03-24"
    }
    ```
    """
    _require_model()
    try:
        return predict_single(campaign)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post(
    "/predict/batch",
    response_model=BatchPredictionOutput,
    tags=["Prediction"],
)
async def predict_batch_endpoint(body: BatchCampaignInput) -> BatchPredictionOutput:
    """
    Predict product_sales for a batch of influencer campaigns.

    Useful for comparing multiple campaign configurations side-by-side
    during demos or campaign planning sessions.

    Accepts up to 500 campaigns per request.
    """
    _require_model()
    try:
        results = predict_batch(body.campaigns)
        return BatchPredictionOutput(predictions=results, count=len(results))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
