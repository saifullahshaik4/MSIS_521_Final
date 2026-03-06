"""
Influencer Matchmaker — FastAPI application entry point.

Start the server:
    uvicorn app.main:app --reload --port 8000

Or via the helper script:
    python -m app.main
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import health, model_info, predict
from app.config import settings
from app.core.logging_config import get_logger, setup_logging
from app.ml.model_registry import ModelRegistry

setup_logging()
logger = get_logger(__name__)


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the ML model at startup; release resources at shutdown."""
    try:
        ModelRegistry.load()
        logger.info("Model loaded successfully at startup.")
    except FileNotFoundError as exc:
        logger.warning(
            "Model artifact not found at startup. "
            "Prediction endpoints will return 503 until the model is trained.\n"
            "Run:  python -m app.ml.train\n"
            "Error: %s",
            exc,
        )
    yield
    logger.info("Shutting down Influencer Matchmaker backend.")


# ── FastAPI app ───────────────────────────────────────────────────────────────

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.PROJECT_VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Allow all origins in development; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(health.router)
app.include_router(predict.router)
app.include_router(model_info.router)


# ── Root endpoint ─────────────────────────────────────────────────────────────

@app.get("/", tags=["System"])
async def root() -> JSONResponse:
    """
    Project overview and current backend scope.

    Explains what the Influencer Matchmaker backend does at Phase 1
    and how it is designed to evolve into the full matching platform.
    """
    return JSONResponse(
        content={
            "project": settings.PROJECT_NAME,
            "client": "EcoTrail Apparel (hypothetical eco-friendly outdoor brand)",
            "version": settings.PROJECT_VERSION,
            "description": settings.PROJECT_DESCRIPTION,
            "current_phase": {
                "phase": 1,
                "scope": "Structured campaign performance prediction",
                "target_variable": "product_sales",
                "approach": (
                    "Supervised ML regression trained on historical campaign "
                    "metadata (platform, influencer category, campaign type, "
                    "engagements, reach, duration)."
                ),
                "models_trained": [
                    "LinearRegression",
                    "RandomForestRegressor",
                    "GradientBoostingRegressor",
                ],
            },
            "future_phases": {
                "phase_2": "Semantic influencer-brand text matching using Sentence-BERT embeddings",
                "phase_3": "Cosine similarity ranking + weighted hybrid score (structured + semantic)",
                "phase_4": "Vector database integration (FAISS / Pinecone) for scalable matching",
            },
            "api_endpoints": {
                "GET /health": "Service health check",
                "GET /model/info": "Model metadata and features",
                "GET /model/evaluation": "Evaluation metrics for all candidate models",
                "GET /model/feature-importance": "Ranked feature importances",
                "POST /predict": "Single campaign prediction",
                "POST /predict/batch": "Batch campaign predictions",
                "GET /docs": "Interactive API documentation (Swagger UI)",
                "GET /redoc": "Alternative API documentation (ReDoc)",
            },
        }
    )


# ── Dev server ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=True,
    )
