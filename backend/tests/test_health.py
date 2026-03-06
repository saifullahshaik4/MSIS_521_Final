"""Tests for the health and root endpoints."""


def test_health_ok(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert "status" in data
    assert "service" in data
    assert data["service"] == "influencer-matchmaker-backend"


def test_root_returns_project_info(client):
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert "project" in data
    assert "current_phase" in data
    assert "api_endpoints" in data
    assert data["current_phase"]["target_variable"] == "product_sales"
