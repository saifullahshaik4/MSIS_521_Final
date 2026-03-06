"""
Data loader for the Influencer Matchmaker ML pipeline.

Loads and validates the influencer marketing ROI dataset.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from app.core.logging_config import get_logger

logger = get_logger(__name__)

REQUIRED_COLUMNS = {
    "campaign_id",
    "platform",
    "influencer_category",
    "campaign_type",
    "start_date",
    "engagements",
    "estimated_reach",
    "product_sales",
    "campaign_duration_days",
    "end_date",
}


def load_dataset(csv_path: Path) -> pd.DataFrame:
    """
    Load the CSV dataset and validate its schema.

    Args:
        csv_path: Absolute path to the CSV file.

    Returns:
        Validated DataFrame.

    Raises:
        FileNotFoundError: If the CSV does not exist.
        ValueError: If required columns are missing.
    """
    if not csv_path.exists():
        raise FileNotFoundError(f"Dataset not found: {csv_path}")

    logger.info("Loading dataset from %s", csv_path)
    df = pd.read_csv(csv_path, low_memory=False)
    logger.info("Loaded %d rows × %d cols", *df.shape)

    missing_cols = REQUIRED_COLUMNS - set(df.columns)
    if missing_cols:
        raise ValueError(f"Dataset is missing required columns: {missing_cols}")

    return df
