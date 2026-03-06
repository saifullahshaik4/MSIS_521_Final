"""
Pydantic request/response schemas for the Influencer Matchmaker API.

All datetime strings must be ISO-8601 (YYYY-MM-DD).
Unknown categorical values are accepted but may reduce prediction accuracy.
"""

from __future__ import annotations

from datetime import date
from typing import Any, Optional

from pydantic import BaseModel, Field, field_validator


# ── Prediction input ──────────────────────────────────────────────────────────

class CampaignInput(BaseModel):
    """Structured input for a single influencer campaign prediction."""

    platform: str = Field(
        ...,
        description="Social media platform (e.g. Instagram, TikTok, YouTube).",
        examples=["Instagram"],
    )
    influencer_category: str = Field(
        ...,
        description="Content niche of the influencer (e.g. Fashion, Fitness).",
        examples=["Fashion"],
    )
    campaign_type: str = Field(
        ...,
        description="Type of campaign (e.g. Sponsored Post, Giveaway).",
        examples=["Sponsored Post"],
    )
    engagements: float = Field(
        ..., ge=0, description="Total engagement count (likes + comments etc.)."
    )
    estimated_reach: float = Field(
        ..., ge=0, description="Estimated audience reach for the campaign."
    )
    campaign_duration_days: int = Field(
        ..., gt=0, description="Planned campaign duration in days."
    )
    start_date: Optional[str] = Field(
        None,
        description="Campaign start date (YYYY-MM-DD). Used for date features.",
        examples=["2022-03-10"],
    )
    end_date: Optional[str] = Field(
        None,
        description="Campaign end date (YYYY-MM-DD). Used for date features.",
        examples=["2022-03-24"],
    )

    @field_validator("start_date", "end_date", mode="before")
    @classmethod
    def validate_date(cls, v: Any) -> Optional[str]:
        if v is None:
            return None
        try:
            date.fromisoformat(str(v)[:10])
        except ValueError as exc:
            raise ValueError(f"Invalid date '{v}'. Expected YYYY-MM-DD.") from exc
        return str(v)[:10]


class BatchCampaignInput(BaseModel):
    """Batch of campaigns for bulk prediction."""

    campaigns: list[CampaignInput] = Field(
        ..., min_length=1, max_length=500, description="List of campaign inputs."
    )


# ── Prediction output ─────────────────────────────────────────────────────────

class PredictionOutput(BaseModel):
    """Response for a single campaign prediction."""

    predicted_product_sales: float = Field(
        ..., description="Model-predicted product sales value."
    )
    model_name: str = Field(..., description="Name of the selected ML model.")
    target: str = Field(default="product_sales", description="Target variable name.")
    feature_summary: dict[str, Any] = Field(
        ..., description="Echo of the input features used for prediction."
    )
    notes: list[str] = Field(
        default_factory=list,
        description="Disclaimers and contextual notes about the prediction.",
    )


class BatchPredictionOutput(BaseModel):
    """Response for batch campaign predictions."""

    predictions: list[PredictionOutput]
    count: int


# ── Model info ────────────────────────────────────────────────────────────────

class ModelInfoResponse(BaseModel):
    """Metadata about the currently loaded model."""

    model_name: str
    target_variable: str
    features_used: list[str]
    training_timestamp: Optional[str]
    dataset_shape: Optional[dict[str, int]]
    preprocessing_notes: list[str]
    artifact_paths: dict[str, str]
    business_context: str


# ── Evaluation ────────────────────────────────────────────────────────────────

class ModelMetrics(BaseModel):
    """Metrics for a single candidate model."""

    model_name: str
    mae: float
    rmse: float
    r2: float


class EvaluationResponse(BaseModel):
    """Full evaluation summary across all candidate models."""

    best_model: str
    selection_rule: str
    all_models: list[ModelMetrics]
    performance_notes: list[str]


# ── Feature importance ────────────────────────────────────────────────────────

class FeatureImportanceItem(BaseModel):
    feature: str
    importance: float


class FeatureImportanceResponse(BaseModel):
    model_name: str
    supported: bool
    features: list[FeatureImportanceItem]
    note: Optional[str] = None


# ── Health ────────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    service: str
