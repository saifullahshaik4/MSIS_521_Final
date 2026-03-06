"""
Feature engineering for the Influencer Matchmaker ML pipeline.

Mirrors the notebook logic but with robust null handling and
clean separation so date features can be toggled on/off.
"""

from __future__ import annotations

import pandas as pd

from app.core.logging_config import get_logger

logger = get_logger(__name__)

# Columns to drop before modelling (identifiers, raw date objects)
DROP_COLUMNS = ["campaign_id", "start_date", "end_date"]


def engineer_features(df: pd.DataFrame, include_date_features: bool = True) -> pd.DataFrame:
    """
    Apply all feature engineering steps to the raw DataFrame.

    Steps:
      1. Parse start_date and end_date to datetime.
      2. Optionally extract year / month / day / dayofweek from each.
      3. Compute calculated_duration (end - start in days) as a sanity check.
      4. Drop identifier and raw-date columns.

    Args:
        df: Raw DataFrame loaded from CSV.
        include_date_features: If True, adds date-derived columns.
                                Set False if dates add noise.

    Returns:
        Feature-engineered DataFrame ready for preprocessing.
    """
    df = df.copy()

    # ── Parse dates ───────────────────────────────────────────────────────────
    df["start_date"] = pd.to_datetime(df["start_date"], errors="coerce")
    df["end_date"] = pd.to_datetime(df["end_date"], errors="coerce")

    n_bad_start = df["start_date"].isna().sum()
    n_bad_end = df["end_date"].isna().sum()
    if n_bad_start:
        logger.warning("start_date: %d rows could not be parsed as datetime.", n_bad_start)
    if n_bad_end:
        logger.warning("end_date: %d rows could not be parsed as datetime.", n_bad_end)

    # ── Date-derived features ─────────────────────────────────────────────────
    if include_date_features:
        df["start_year"] = df["start_date"].dt.year
        df["start_month"] = df["start_date"].dt.month
        df["start_day"] = df["start_date"].dt.day
        df["start_dayofweek"] = df["start_date"].dt.dayofweek

        df["end_year"] = df["end_date"].dt.year
        df["end_month"] = df["end_date"].dt.month
        df["end_day"] = df["end_date"].dt.day
        df["end_dayofweek"] = df["end_date"].dt.dayofweek

        # calculated_duration is intentionally omitted: campaign_duration_days
        # already captures this and including both causes near-perfect
        # collinearity which destabilises linear models.

        # Check how many new date columns have nulls (notebook found many)
        date_cols = [
            "start_year", "start_month", "start_day", "start_dayofweek",
            "end_year", "end_month", "end_day", "end_dayofweek",
        ]
        null_pct = df[date_cols].isna().mean().max() * 100
        if null_pct > 50:
            logger.warning(
                "Date features contain >50%% nulls (%.1f%%). "
                "They will be imputed during preprocessing, but their signal may be weak.",
                null_pct,
            )
        logger.info("Date features engineered: %s", date_cols)

    # ── Drop identifier / raw-date columns ────────────────────────────────────
    cols_to_drop = [c for c in DROP_COLUMNS if c in df.columns]
    df = df.drop(columns=cols_to_drop)
    logger.info("Dropped columns: %s", cols_to_drop)

    return df


def extract_date_features_from_input(
    start_date_str: str | None,
    end_date_str: str | None,
) -> dict:
    """
    Extract date features from raw date strings for a single inference row.
    Returns a dict of date-derived values (NaN where unavailable).
    Used by the inference layer to match training feature set.
    """
    import numpy as np

    result: dict = {
        "start_year": np.nan, "start_month": np.nan,
        "start_day": np.nan, "start_dayofweek": np.nan,
        "end_year": np.nan, "end_month": np.nan,
        "end_day": np.nan, "end_dayofweek": np.nan,
    }

    try:
        if start_date_str:
            sd = pd.Timestamp(start_date_str)
            result.update({
                "start_year": sd.year, "start_month": sd.month,
                "start_day": sd.day, "start_dayofweek": sd.dayofweek,
            })
    except Exception:
        pass

    try:
        if end_date_str:
            ed = pd.Timestamp(end_date_str)
            result.update({
                "end_year": ed.year, "end_month": ed.month,
                "end_day": ed.day, "end_dayofweek": ed.dayofweek,
            })
    except Exception:
        pass

    return result
