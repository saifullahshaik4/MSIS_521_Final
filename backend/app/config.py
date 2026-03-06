"""
Application configuration for the Influencer Matchmaker backend.
Values can be overridden via environment variables or a .env file.
"""

from pathlib import Path
from pydantic_settings import BaseSettings


BASE_DIR = Path(__file__).resolve().parent.parent  # backend/


class Settings(BaseSettings):
    # ── Project metadata ──────────────────────────────────────────────────────
    PROJECT_NAME: str = "Influencer Matchmaker Backend"
    PROJECT_VERSION: str = "1.0.0"
    PROJECT_DESCRIPTION: str = (
        "AI-augmented digital marketing backend for EcoTrail Apparel. "
        "Phase 1 predicts campaign product_sales from structured campaign "
        "attributes. Designed to evolve into a full semantic influencer-brand "
        "matching platform."
    )

    # ── Paths ─────────────────────────────────────────────────────────────────
    DATA_DIR: Path = BASE_DIR / "data"
    ARTIFACTS_DIR: Path = BASE_DIR / "artifacts"
    REPORTS_DIR: Path = BASE_DIR / "artifacts" / "reports"

    DATASET_FILENAME: str = "influencer_marketing_roi_dataset.csv"

    MODEL_ARTIFACT: Path = BASE_DIR / "artifacts" / "best_model.joblib"
    METADATA_ARTIFACT: Path = BASE_DIR / "artifacts" / "model_metadata.json"
    METRICS_ARTIFACT: Path = BASE_DIR / "artifacts" / "evaluation_metrics.json"
    FEATURE_IMPORTANCE_ARTIFACT: Path = BASE_DIR / "artifacts" / "feature_importance.csv"

    # ── ML settings ───────────────────────────────────────────────────────────
    TARGET_COLUMN: str = "product_sales"
    TEST_SIZE: float = 0.2
    RANDOM_STATE: int = 42

    # Known categorical values (used for input validation)
    KNOWN_PLATFORMS: list[str] = [
        "Instagram", "TikTok", "YouTube", "Twitter", "Facebook", "LinkedIn"
    ]
    KNOWN_CATEGORIES: list[str] = [
        "Fashion", "Fitness", "Food", "Travel", "Technology", "Beauty",
        "Lifestyle", "Gaming", "Sports", "Finance", "Education", "Health",
        "Entertainment", "Music", "Art"
    ]
    KNOWN_CAMPAIGN_TYPES: list[str] = [
        "Sponsored Post", "Product Launch", "Brand Awareness",
        "Giveaway", "Affiliate", "Story", "Reel", "Review"
    ]

    # ── API settings ──────────────────────────────────────────────────────────
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
