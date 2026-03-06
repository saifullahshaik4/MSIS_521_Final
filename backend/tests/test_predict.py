"""
Tests for prediction endpoints (single + batch) and model info endpoints.
"""

import pytest

VALID_CAMPAIGN = {
    "platform": "Instagram",
    "influencer_category": "Fashion",
    "campaign_type": "Sponsored Post",
    "engagements": 25000,
    "estimated_reach": 120000,
    "campaign_duration_days": 14,
    "start_date": "2022-03-10",
    "end_date": "2022-03-24",
}


# ── Single prediction ─────────────────────────────────────────────────────────

def test_predict_single_returns_200(client):
    resp = client.post("/predict", json=VALID_CAMPAIGN)
    assert resp.status_code == 200


def test_predict_single_has_expected_keys(client):
    resp = client.post("/predict", json=VALID_CAMPAIGN)
    data = resp.json()
    assert "predicted_product_sales" in data
    assert "model_name" in data
    assert "target" in data
    assert data["target"] == "product_sales"
    assert isinstance(data["predicted_product_sales"], (int, float))
    assert len(data["notes"]) > 0


def test_predict_single_feature_summary_echoed(client):
    resp = client.post("/predict", json=VALID_CAMPAIGN)
    data = resp.json()
    assert data["feature_summary"]["platform"] == "Instagram"
    assert data["feature_summary"]["influencer_category"] == "Fashion"


# ── Input validation ──────────────────────────────────────────────────────────

def test_predict_rejects_negative_engagements(client):
    bad = {**VALID_CAMPAIGN, "engagements": -100}
    resp = client.post("/predict", json=bad)
    assert resp.status_code == 422


def test_predict_rejects_zero_duration(client):
    bad = {**VALID_CAMPAIGN, "campaign_duration_days": 0}
    resp = client.post("/predict", json=bad)
    assert resp.status_code == 422


def test_predict_rejects_bad_date(client):
    bad = {**VALID_CAMPAIGN, "start_date": "not-a-date"}
    resp = client.post("/predict", json=bad)
    assert resp.status_code == 422


def test_predict_works_without_dates(client):
    campaign_no_dates = {k: v for k, v in VALID_CAMPAIGN.items() if "date" not in k}
    resp = client.post("/predict", json=campaign_no_dates)
    assert resp.status_code == 200


# ── Batch prediction ──────────────────────────────────────────────────────────

def test_predict_batch_multiple_campaigns(client):
    body = {"campaigns": [VALID_CAMPAIGN, VALID_CAMPAIGN, VALID_CAMPAIGN]}
    resp = client.post("/predict/batch", json=body)
    assert resp.status_code == 200
    data = resp.json()
    assert data["count"] == 3
    assert len(data["predictions"]) == 3


def test_predict_batch_empty_list_rejected(client):
    resp = client.post("/predict/batch", json={"campaigns": []})
    assert resp.status_code == 422


# ── Model info endpoints ──────────────────────────────────────────────────────

def test_model_info_returns_200(client):
    resp = client.get("/model/info")
    assert resp.status_code == 200
    data = resp.json()
    assert "model_name" in data
    assert "target_variable" in data
    assert data["target_variable"] == "product_sales"


def test_model_evaluation_returns_all_models(client):
    resp = client.get("/model/evaluation")
    assert resp.status_code == 200
    data = resp.json()
    assert "best_model" in data
    assert "all_models" in data
    assert len(data["all_models"]) == 3


def test_feature_importance_endpoint(client):
    """Feature importance endpoint should return 200; content depends on artifact presence."""
    resp = client.get("/model/feature-importance")
    # 200 always (either with data or with 'supported: false' message)
    assert resp.status_code == 200
    data = resp.json()
    assert "model_name" in data
    assert "supported" in data
