# Influencer Matchmaker — Backend

**MSIS 521 Final Project | EcoTrail Apparel**

---

## Project Overview

**Influencer Matchmaker** is an AI-augmented digital marketing decision-support tool built for **EcoTrail Apparel**, a hypothetical eco-friendly outdoor apparel brand.

### The Problem

Brands waste significant time and money manually scouting influencers, relying heavily on vanity metrics (follower count) rather than actual brand-content alignment. Poor influencer selection leads to wasted campaign budget and low ROI.

### The Solution

An NLP-powered (and ML-powered) backend that helps brands identify influencers whose content genuinely aligns with their campaign brief and brand values — not just their audience size.

---

## Current Backend Scope (Phase 1)

Phase 1 uses a **structured campaign dataset** (150,000 historical influencer marketing campaigns) to:

- Predict **product sales** from campaign attributes (platform, influencer category, campaign type, engagement metrics, duration)
- Compare multiple ML models (Linear Regression, Random Forest, Gradient Boosting)
- Expose a clean REST API for predictions and model transparency
- Generate presentation-ready charts for the class demo

> **Note:** Phase 1 does not yet implement semantic influencer-content text matching. That is the Phase 2 vision (see [Future Architecture](#future-architecture-direction) below).

---

## Setup Instructions

### 1. Prerequisites

- Python 3.10+
- `pip` or a virtual environment manager

### 2. Install dependencies

```bash
cd backend/
pip install -r requirements.txt
```

### 3. Train the model

This is required before starting the API server.

```bash
cd backend/
python -m app.ml.train
```

This will:
- Load `data/influencer_marketing_roi_dataset.csv`
- Engineer features
- Train and evaluate 3 candidate models
- Save the best model to `artifacts/best_model.joblib`
- Save metrics, metadata, and feature importance to `artifacts/`
- Generate presentation charts to `artifacts/reports/`

### 4. Start the API server

```bash
cd backend/
uvicorn app.main:app --reload --port 8000
```

API docs available at:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### 5. Run the tests

```bash
cd backend/
pytest tests/ -v
```

### 6. (Optional) Regenerate charts only

```bash
cd backend/
python scripts/generate_reports.py
```

---

## API Usage Examples

### Health check

```bash
curl http://localhost:8000/health
```

```json
{"status": "ok", "service": "influencer-matchmaker-backend"}
```

### Single campaign prediction

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "Instagram",
    "influencer_category": "Fashion",
    "campaign_type": "Sponsored Post",
    "engagements": 25000,
    "estimated_reach": 120000,
    "campaign_duration_days": 14,
    "start_date": "2022-03-10",
    "end_date": "2022-03-24"
  }'
```

```json
{
  "predicted_product_sales": 1487.32,
  "model_name": "RandomForestRegressor",
  "target": "product_sales",
  "feature_summary": { ... },
  "notes": [
    "Prediction is based on historical structured campaign data (Phase 1 backend).",
    "Current backend does not yet perform semantic influencer-content matching.",
    ...
  ]
}
```

### Batch prediction

```bash
curl -X POST http://localhost:8000/predict/batch \
  -H "Content-Type: application/json" \
  -d '{
    "campaigns": [
      {"platform": "Instagram", "influencer_category": "Fashion", "campaign_type": "Sponsored Post", "engagements": 25000, "estimated_reach": 120000, "campaign_duration_days": 14},
      {"platform": "TikTok",    "influencer_category": "Fitness",  "campaign_type": "Brand Awareness", "engagements": 80000, "estimated_reach": 500000, "campaign_duration_days": 7}
    ]
  }'
```

### Model info

```bash
curl http://localhost:8000/model/info
curl http://localhost:8000/model/evaluation
curl http://localhost:8000/model/feature-importance
```

---

## Folder Structure

```
backend/
├── app/
│   ├── main.py                  # FastAPI app + lifespan
│   ├── config.py                # Settings (Pydantic BaseSettings)
│   ├── api/
│   │   └── routes/
│   │       ├── health.py        # GET /health
│   │       ├── predict.py       # POST /predict, POST /predict/batch
│   │       └── model_info.py    # GET /model/info, /evaluation, /feature-importance
│   ├── core/
│   │   ├── schemas.py           # Pydantic request/response models
│   │   └── logging_config.py    # Centralised logging
│   ├── ml/
│   │   ├── data_loader.py       # CSV loading + schema validation
│   │   ├── feature_engineering.py  # Date feature extraction
│   │   ├── preprocessing.py     # ColumnTransformer builder
│   │   ├── train.py             # Full training pipeline (run as __main__)
│   │   ├── evaluate.py          # Metrics + chart generation
│   │   ├── inference.py         # Input → DataFrame for prediction
│   │   └── model_registry.py    # Singleton model loader/cache
│   └── services/
│       └── prediction_service.py  # Business logic for predictions
├── data/
│   └── influencer_marketing_roi_dataset.csv
├── artifacts/
│   ├── best_model.joblib        # Trained model (generated by train.py)
│   ├── model_metadata.json      # Training metadata
│   ├── evaluation_metrics.json  # All model metrics
│   ├── feature_importance.csv   # Feature importance rankings
│   └── reports/                 # Presentation charts (PNG)
├── notebooks/
│   └── influencer_marketing_ml_analysis.ipynb  # Reference notebook
├── scripts/
│   └── generate_reports.py      # Standalone chart regeneration
├── tests/
│   ├── conftest.py              # Shared fixtures + mock registry
│   ├── test_health.py           # Health + root endpoint tests
│   └── test_predict.py          # Prediction + model info tests
├── requirements.txt
├── .env.example
└── README.md
```

---

## ML Pipeline Overview

| Step | Detail |
|------|--------|
| **Data** | 150,000 historical influencer marketing campaigns |
| **Target** | `product_sales` (regression) |
| **Features** | platform, influencer_category, campaign_type, engagements, estimated_reach, campaign_duration_days + date-derived features |
| **Preprocessing** | Median imputation (numeric), mode imputation + OneHotEncoder (categorical) |
| **Models** | LinearRegression, RandomForestRegressor, GradientBoostingRegressor |
| **Selection** | Best R²; if all R² ≤ 0, lowest RMSE |
| **Evaluation** | MAE, RMSE, R² on 20% holdout test set |
| **Artifacts** | model.joblib, metadata.json, metrics.json, feature_importance.csv, charts/ |

### Notebook alignment

The training pipeline (`app/ml/train.py`) directly mirrors the logic from `notebooks/influencer_marketing_ml_analysis.ipynb`:

| Notebook cell | Backend module |
|---------------|----------------|
| Data loading | `app/ml/data_loader.py` |
| Date feature extraction | `app/ml/feature_engineering.py` |
| ColumnTransformer setup | `app/ml/preprocessing.py` |
| Model training loop | `app/ml/train.py → run_training()` |
| Metric computation | `app/ml/evaluate.py → compute_metrics()` |
| Actual vs Predicted chart | `app/ml/evaluate.py → generate_all_charts()` |
| Feature importance chart | `app/ml/evaluate.py → generate_all_charts()` |

---

## Model Limitations (Honest Assessment)

> Transparency about model performance is intentional and important for the class rubric.

- The current dataset contains **structured campaign metadata only** — no influencer bios, captions, or hashtags.
- Without text/content signals, the model's ability to explain variance in `product_sales` is limited.
- **R² may be low or negative.** This does not mean the prototype is broken — it means Phase 1 data alone is insufficient for strong prediction.
- The backend is a **valid foundation and prototype**, honest about its current limitations.
- Full predictive power requires the Phase 2 NLP layer (semantic content matching).

---

## Future Architecture Direction

Phase 2 will add semantic influencer-brand matching on top of this backend:

```
Phase 1 (current)
  Structured campaign data → ML regression → product_sales prediction

Phase 2
  Influencer bios + content captions → Sentence-BERT embeddings
  Brand campaign brief → BERT embedding
  Cosine similarity → ranked influencer shortlist

Phase 3
  Hybrid score = α × structured_prediction + β × semantic_similarity
  Configurable weights per campaign objective

Phase 4
  Vector database (FAISS / Pinecone) for scalable real-time matching
```

The modular architecture of this backend (services/, ml/, api/) is designed to accommodate these additions cleanly. Future modules will include:

- `app/ml/embedding_service.py` — Sentence-BERT text embedding
- `app/ml/matching_service.py` — cosine similarity computation
- `app/ml/ranking_service.py` — weighted hybrid scoring
- `app/ml/vector_store.py` — vector index integration

---

## Business Framing

> For the course presentation and rubric.

This backend is:

**An AI-powered influencer marketing decision-support system that predicts structured campaign outcomes today, and is architecturally designed to evolve into a full influencer-brand semantic matching platform.**

- **Who uses it?** Digital marketing teams at brands like EcoTrail Apparel.
- **What problem does it solve?** Removes guesswork from influencer selection. Moves decisions from gut-feel + vanity metrics toward data-driven, content-aligned matching.
- **Why does it matter?** Influencer marketing is a $21B+ industry. Even small improvements in match quality translate directly to campaign ROI.
- **What makes it AI-augmented?** ML regression for outcome prediction (Phase 1) + NLP semantic matching (Phase 2).
