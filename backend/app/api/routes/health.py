"""Health-check endpoint."""

from fastapi import APIRouter

from app.core.schemas import HealthResponse
from app.ml.model_registry import ModelRegistry

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check() -> HealthResponse:
    """
    Returns service health status.

    Also reports whether the ML model is loaded and ready to serve predictions.
    """
    return HealthResponse(
        status="ok" if ModelRegistry.is_loaded() else "degraded — model not loaded",
        service="influencer-matchmaker-backend",
    )
