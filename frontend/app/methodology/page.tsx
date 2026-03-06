import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Database,
  FileText,
  Leaf,
  MessageSquare,
  Network,
  Search,
  Sparkles,
  Star,
  User,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

// ── Process flow step ─────────────────────────────────────────────────────────
function FlowStep({
  number,
  icon: Icon,
  title,
  description,
  badge,
}: {
  number: number;
  icon: React.ElementType;
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="relative flex gap-5">
      {/* Connector line */}
      <div className="flex flex-col items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="mt-2 h-full w-px bg-gray-200" />
      </div>
      <div className="pb-8 min-w-0">
        <div className="mb-0.5 flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Step {number}
          </span>
          {badge && <span className="badge-green">{badge}</span>}
        </div>
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <p className="mt-1 text-sm text-gray-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        badge="Project Methodology"
        title="How Influencer Matchmaker Works"
        subtitle="From business problem to working AI prototype — the full project narrative for EcoTrail Apparel."
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-10 lg:col-span-2">

          {/* Business Context */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              The Business Context
            </h2>
            <div className="card p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50">
                  <Leaf className="h-5 w-5 text-brand" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">EcoTrail Apparel</h3>
                  <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">
                    EcoTrail Apparel is an eco-friendly outdoor clothing brand
                    targeting sustainability-conscious consumers who value
                    adventure and ethical production. As a growing brand, they
                    rely on influencer partnerships to reach their target audience —
                    but the current influencer selection process is manual,
                    time-consuming, and driven by follower counts rather than
                    genuine brand alignment.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  icon: User,
                  title: "Target User",
                  value: "Digital marketing team at EcoTrail Apparel",
                },
                {
                  icon: Search,
                  title: "Core Problem",
                  value: "Manual influencer discovery with no performance data",
                },
                {
                  icon: Star,
                  title: "Desired Outcome",
                  value: "Data-driven influencer selection for maximum campaign ROI",
                },
              ].map(({ icon: Icon, title, value }) => (
                <div key={title} className="card p-4">
                  <Icon className="mb-2 h-4 w-4 text-brand" />
                  <p className="text-xs font-semibold text-gray-500">{title}</p>
                  <p className="mt-1 text-sm text-gray-800">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Phase 1 Pipeline */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Phase 1 — Current System Pipeline
            </h2>
            <div className="card p-6">
              <FlowStep
                number={1}
                icon={Database}
                title="Dataset Ingestion"
                description="150,000 historical influencer marketing campaigns are loaded from a structured CSV. Each record contains platform, category, campaign type, engagements, estimated reach, product sales, and duration."
                badge="Complete"
              />
              <FlowStep
                number={2}
                icon={FileText}
                title="Feature Engineering"
                description="campaign_id is dropped. Categorical variables (platform, category, type) are one-hot encoded. Numeric features (engagements, reach, duration) are median-imputed and scaled. The target variable is product_sales."
                badge="Complete"
              />
              <FlowStep
                number={3}
                icon={Brain}
                title="Multi-Model Training"
                description="Three candidate models are trained and evaluated on an 80/20 split: Ridge Regression, Random Forest Regressor, and Gradient Boosting Regressor. Each is evaluated on MAE, RMSE, and R²."
                badge="Complete"
              />
              <FlowStep
                number={4}
                icon={BarChart3}
                title="Model Selection & Artifact Export"
                description="The best model is selected by R² (or lowest RMSE if all R² values are ≤ 0). The model, metadata, evaluation metrics, and charts are saved to disk as production artifacts."
                badge="Complete"
              />
              <FlowStep
                number={5}
                icon={Zap}
                title="FastAPI Prediction Service"
                description="The trained model is loaded at API startup via a model registry singleton. POST /predict accepts a single campaign configuration. POST /predict/batch handles multiple scenarios. Endpoints return structured JSON with predictions, model details, and contextual notes."
                badge="Complete"
              />
              <FlowStep
                number={6}
                icon={Sparkles}
                title="Frontend Decision Support UI"
                description="This Next.js frontend connects to the backend API. Users input campaign parameters, receive predictions, compare scenarios, and inspect model transparency — all in a polished, demo-ready interface."
                badge="Complete"
              />
            </div>
          </section>

          {/* Data section */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              The Dataset
            </h2>
            <div className="card p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Total Rows", value: "150,000" },
                  { label: "Train / Test", value: "120K / 30K" },
                  { label: "Target", value: "product_sales" },
                  { label: "Date Range", value: "2022–2023" },
                ].map(({ label, value }) => (
                  <div key={label} className="rounded-xl bg-gray-50 p-3 text-center">
                    <p className="text-lg font-bold text-gray-900">{value}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                The dataset contains structured campaign metadata across 6
                platforms (Instagram, TikTok, YouTube, Twitter, Facebook,
                LinkedIn), 15 influencer content categories, and 8 campaign
                types. It is a <strong>Phase 1 structural dataset</strong> —
                it does not include influencer bios, captions, or any text
                content, which is why predictive signal for product_sales is
                limited. Phase 2 will address this.
              </p>
            </div>
          </section>

          {/* Honest assessment */}
          <section>
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Honest Assessment
            </h2>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <p className="text-sm text-amber-800 leading-relaxed">
                The Phase 1 prototype successfully demonstrates a{" "}
                <strong>complete, production-style ML pipeline</strong>:
                data ingestion → feature engineering → model training →
                evaluation → artifact persistence → REST API →
                interactive UI. However, all candidate models produce
                near-zero or negative R² scores, confirming that
                structured campaign metadata alone is{" "}
                <strong>
                  insufficiently predictive of product sales
                </strong>
                . This is an expected and honest finding — not a failure.
                It validates the need for Phase 2 (semantic content
                matching) and demonstrates the team&apos;s ability to
                evaluate and communicate model limitations clearly.
              </p>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Phase 2 roadmap */}
          <div className="card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Network className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-semibold text-gray-700">
                Phase 2 — Semantic Matching
              </h3>
            </div>
            <p className="mb-4 text-xs text-gray-500 leading-relaxed">
              The planned Phase 2 system will add NLP-powered
              influencer-brand alignment on top of Phase 1.
            </p>
            <div className="space-y-3">
              {[
                {
                  icon: MessageSquare,
                  title: "Text Ingestion",
                  detail: "Influencer bios, captions, hashtags",
                },
                {
                  icon: Brain,
                  title: "Sentence-BERT Embeddings",
                  detail: "Dense vector representation of content",
                },
                {
                  icon: Network,
                  title: "Cosine Similarity",
                  detail: "Brand brief ↔ influencer content match score",
                },
                {
                  icon: Star,
                  title: "Hybrid Ranking",
                  detail: "α × performance + β × semantic fit",
                },
              ].map(({ icon: Icon, title, detail }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-forest-50">
                    <Icon className="h-3.5 w-3.5 text-brand" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      {title}
                    </p>
                    <p className="text-xs text-gray-400">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tech stack */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Tech Stack
            </h3>
            <div className="space-y-2">
              {[
                { label: "Backend", value: "FastAPI + Python" },
                { label: "ML", value: "scikit-learn + joblib" },
                { label: "Data", value: "pandas + numpy" },
                { label: "Frontend", value: "Next.js + TypeScript" },
                { label: "Styling", value: "Tailwind CSS" },
                { label: "Charts", value: "Recharts" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-800">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Explore the Prototype
            </h3>
            <div className="space-y-2">
              {[
                { label: "Try the Predictor", href: "/predictor" },
                { label: "Compare Scenarios", href: "/compare" },
                { label: "View Model Insights", href: "/insights" },
              ].map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  {label}
                  <ArrowRight className="h-3.5 w-3.5 text-gray-400" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
