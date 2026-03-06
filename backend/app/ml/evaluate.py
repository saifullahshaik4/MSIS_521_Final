"""
Model evaluation utilities and chart generation.

Evaluation metrics: MAE, RMSE, R².
Charts are saved to artifacts/reports/ for use in class presentations.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from app.core.logging_config import get_logger

logger = get_logger(__name__)


# ── Metric computation ────────────────────────────────────────────────────────

def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray, model_name: str) -> dict[str, Any]:
    """Compute MAE, RMSE and R² for a single model's predictions."""
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    r2 = float(r2_score(y_true, y_pred))
    logger.info("[%s] MAE=%.2f  RMSE=%.2f  R²=%.4f", model_name, mae, rmse, r2)
    return {"model_name": model_name, "mae": mae, "rmse": rmse, "r2": r2}


def select_best_model(results: list[dict[str, Any]]) -> str:
    """
    Select the best model by highest R², with MAE as tiebreaker.
    If all R² values are negative/near-zero, the model with the
    lowest RMSE is chosen as the least-bad option.
    """
    if all(r["r2"] <= 0 for r in results):
        best = min(results, key=lambda r: r["rmse"])
        logger.warning(
            "All R² values ≤ 0. Selecting model with lowest RMSE: %s",
            best["model_name"],
        )
    else:
        best = max(results, key=lambda r: r["r2"])
    logger.info("Selected best model: %s (R²=%.4f)", best["model_name"], best["r2"])
    return best["model_name"]


# ── Chart generation ──────────────────────────────────────────────────────────

def _save_figure(fig, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, bbox_inches="tight", dpi=120)
    logger.info("Saved chart → %s", path)


def generate_all_charts(
    df_raw: pd.DataFrame,
    y_test: np.ndarray,
    y_pred: np.ndarray,
    feature_importance_df: pd.DataFrame | None,
    reports_dir: Path,
) -> list[str]:
    """
    Generate presentation-ready charts and save them to reports_dir.

    Charts produced:
      1. Distribution of product_sales
      2. Average product_sales by platform
      3. Average product_sales by influencer_category
      4. Estimated reach vs product_sales (sample)
      5. Engagements vs product_sales (sample)
      6. Actual vs Predicted product_sales
      7. Top feature importances (if available)

    Returns list of saved file paths.
    """
    import matplotlib
    matplotlib.use("Agg")  # Non-interactive backend for server environments
    import matplotlib.pyplot as plt

    saved: list[str] = []
    reports_dir.mkdir(parents=True, exist_ok=True)

    # 1. Distribution of product_sales
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.hist(df_raw["product_sales"].dropna(), bins=50, color="#4C72B0", edgecolor="white")
    ax.set_xlabel("Product Sales")
    ax.set_ylabel("Number of Campaigns")
    ax.set_title("Distribution of Product Sales")
    _save_figure(fig, reports_dir / "01_sales_distribution.png")
    saved.append(str(reports_dir / "01_sales_distribution.png"))
    plt.close(fig)

    # 2. Average product_sales by platform
    platform_sales = df_raw.groupby("platform")["product_sales"].mean().sort_values()
    fig, ax = plt.subplots(figsize=(9, 5))
    bars = ax.bar(platform_sales.index, platform_sales.values, color="#55A868")
    ax.set_xlabel("Platform")
    ax.set_ylabel("Avg Product Sales")
    ax.set_title("Average Product Sales by Platform")
    ax.tick_params(axis="x", rotation=20)
    for bar in bars:
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + platform_sales.max() * 0.01,
            f"{bar.get_height():.0f}",
            ha="center", va="bottom", fontsize=8,
        )
    _save_figure(fig, reports_dir / "02_sales_by_platform.png")
    saved.append(str(reports_dir / "02_sales_by_platform.png"))
    plt.close(fig)

    # 3. Average product_sales by influencer_category
    cat_sales = df_raw.groupby("influencer_category")["product_sales"].mean().sort_values()
    fig, ax = plt.subplots(figsize=(11, 5))
    ax.bar(cat_sales.index, cat_sales.values, color="#C44E52")
    ax.set_xlabel("Influencer Category")
    ax.set_ylabel("Avg Product Sales")
    ax.set_title("Average Product Sales by Influencer Category")
    ax.tick_params(axis="x", rotation=35)
    _save_figure(fig, reports_dir / "03_sales_by_category.png")
    saved.append(str(reports_dir / "03_sales_by_category.png"))
    plt.close(fig)

    # 4. Estimated reach vs product_sales
    sample = df_raw.sample(min(8000, len(df_raw)), random_state=42)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.scatter(sample["estimated_reach"], sample["product_sales"], alpha=0.15, s=10, color="#8172B2")
    ax.set_xlabel("Estimated Reach")
    ax.set_ylabel("Product Sales")
    ax.set_title("Estimated Reach vs Product Sales")
    _save_figure(fig, reports_dir / "04_reach_vs_sales.png")
    saved.append(str(reports_dir / "04_reach_vs_sales.png"))
    plt.close(fig)

    # 5. Engagements vs product_sales
    sample2 = df_raw.sample(min(8000, len(df_raw)), random_state=7)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.scatter(sample2["engagements"], sample2["product_sales"], alpha=0.15, s=10, color="#CCB974")
    ax.set_xlabel("Engagements")
    ax.set_ylabel("Product Sales")
    ax.set_title("Engagements vs Product Sales")
    _save_figure(fig, reports_dir / "05_engagements_vs_sales.png")
    saved.append(str(reports_dir / "05_engagements_vs_sales.png"))
    plt.close(fig)

    # 6. Actual vs Predicted
    fig, ax = plt.subplots(figsize=(7, 7))
    ax.scatter(y_test, y_pred, alpha=0.2, s=8, color="#4C72B0")
    lims = [min(y_test.min(), y_pred.min()), max(y_test.max(), y_pred.max())]
    ax.plot(lims, lims, "r--", linewidth=1, label="Perfect prediction")
    ax.set_xlabel("Actual Product Sales")
    ax.set_ylabel("Predicted Product Sales")
    ax.set_title("Actual vs Predicted Product Sales")
    ax.legend()
    _save_figure(fig, reports_dir / "06_actual_vs_predicted.png")
    saved.append(str(reports_dir / "06_actual_vs_predicted.png"))
    plt.close(fig)

    # 7. Feature importance
    if feature_importance_df is not None and not feature_importance_df.empty:
        top = feature_importance_df.head(15).sort_values("importance")
        fig, ax = plt.subplots(figsize=(9, 6))
        ax.barh(top["feature"], top["importance"], color="#4C72B0")
        ax.set_xlabel("Importance")
        ax.set_title("Top Feature Importances")
        _save_figure(fig, reports_dir / "07_feature_importance.png")
        saved.append(str(reports_dir / "07_feature_importance.png"))
        plt.close(fig)

    logger.info("Generated %d charts in %s", len(saved), reports_dir)
    return saved
