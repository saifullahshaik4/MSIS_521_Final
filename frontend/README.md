# Influencer Matchmaker — Frontend

**MSIS 521 Final Project | EcoTrail Apparel**

---

## Project Overview

This is the frontend for **Influencer Matchmaker**, an AI-powered influencer marketing decision-support platform built for EcoTrail Apparel. It connects to the backend ML API and presents a polished, demo-ready interface for:

- Predicting campaign performance (product sales) using ML
- Comparing multiple campaign scenarios side-by-side
- Inspecting model transparency and evaluation metrics
- Understanding the project methodology and future roadmap

---

## Pages

| Page | Route | Description |
|------|-------|-------------|
| **Home** | `/` | Landing page with hero, problem/solution, capabilities, and roadmap |
| **Predictor** | `/predictor` | Single campaign prediction form + result card |
| **Compare** | `/compare` | Multi-scenario batch prediction and comparison |
| **Model Insights** | `/insights` | Model info, evaluation metrics, feature importance |
| **Methodology** | `/methodology` | Project context, pipeline flow, tech stack, future vision |

---

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- The backend API running at `http://localhost:8000`

### 2. Install dependencies

```bash
cd frontend/
npm install
```

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` if your backend runs on a different port:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### 4. Start the backend first

```bash
# In the backend/ directory:
python -m app.ml.train    # if not already trained
uvicorn app.main:app --reload --port 8000
```

### 5. Run the frontend

```bash
cd frontend/
npm run dev
```

Open **http://localhost:3000**

---

## Connecting to Backend

The frontend reads `NEXT_PUBLIC_API_BASE_URL` from `.env.local`. All API calls are centralized in `lib/api.ts`.

If the backend is unavailable, the UI shows a helpful error message rather than crashing.

---

## Demo Walkthrough (15-minute class presentation)

1. **Home page** — introduce the project, problem, and solution
2. **Predictor** — show live single-campaign prediction
3. **Compare** — add 2–3 scenarios, run batch prediction, discuss which performs best
4. **Model Insights** — explain the ML model, show metrics honestly, explain limitations
5. **Methodology** — walk through the pipeline, dataset, and Phase 2 roadmap

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React

---

## Folder Structure

```
frontend/
├── app/
│   ├── layout.tsx          Root layout (Navbar + Footer)
│   ├── page.tsx            Home page
│   ├── predictor/page.tsx  Single prediction
│   ├── compare/page.tsx    Batch comparison
│   ├── insights/page.tsx   Model transparency
│   └── methodology/page.tsx Project context
├── components/
│   ├── layout/             Navbar, Footer
│   ├── home/               Hero, ProblemSolution, Capabilities, Roadmap
│   ├── predictor/          CampaignForm, PredictionResult
│   ├── compare/            ScenarioCard, ComparisonTable, ComparisonChart
│   ├── insights/           ModelInfoCard, MetricsTable, FeatureImportanceChart
│   └── ui/                 Spinner, EmptyState, ErrorBanner, PageHeader
├── lib/
│   ├── api.ts              Centralized API calls
│   └── utils.ts            Helpers + dropdown constants
├── types/
│   └── api.ts              TypeScript types aligned with backend schemas
├── .env.local.example
└── README.md
```
