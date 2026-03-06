import { CheckCircle2, Circle, Clock } from "lucide-react";

const phases = [
  {
    phase: "Phase 1",
    status: "complete" as const,
    title: "Structured Campaign Prediction",
    description:
      "ML regression model trained on 150,000 historical campaigns predicts product sales from structured campaign attributes (platform, category, type, engagements, reach, duration).",
    features: [
      "Training pipeline with 3 candidate models",
      "REST API with prediction & batch endpoints",
      "Model evaluation and artifact management",
      "Campaign comparison tool",
    ],
  },
  {
    phase: "Phase 2",
    status: "planned" as const,
    title: "Semantic Influencer Matching",
    description:
      "Ingest influencer bios, captions, and hashtags. Generate Sentence-BERT embeddings for each creator and compute cosine similarity against the brand's campaign brief.",
    features: [
      "Influencer content ingestion pipeline",
      "Sentence-BERT text embeddings",
      "Cosine similarity scoring",
      "Ranked influencer shortlist",
    ],
  },
  {
    phase: "Phase 3",
    status: "planned" as const,
    title: "Hybrid Scoring & Recommendations",
    description:
      "Combine structured performance predictions with semantic content match scores into a single weighted ranking. Surface truly aligned influencer-brand partnerships.",
    features: [
      "Hybrid score: α × performance + β × semantic fit",
      "Configurable weights per campaign objective",
      "Vector database (FAISS / Pinecone) for scale",
      "EcoTrail brand alignment filter",
    ],
  },
];

const statusConfig = {
  complete: {
    icon: CheckCircle2,
    color: "text-brand",
    bg: "bg-forest-50 border-forest-200",
    label: "Built",
    labelClass: "badge-green",
  },
  planned: {
    icon: Clock,
    color: "text-gray-400",
    bg: "bg-gray-50 border-gray-200",
    label: "Roadmap",
    labelClass: "badge-gray",
  },
};

export function Roadmap() {
  return (
    <section className="bg-surface py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <span className="badge-blue mb-3 inline-flex">Product Vision</span>
          <h2 className="text-3xl font-bold text-gray-900">
            From Prediction to Full Semantic Matching
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Phase 1 is live. The architecture is designed to evolve into a
            complete AI-powered influencer discovery and ranking platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {phases.map(({ phase, status, title, description, features }) => {
            const { icon: Icon, color, bg, label, labelClass } = statusConfig[status];
            return (
              <div
                key={phase}
                className={`rounded-2xl border p-6 ${bg}`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-5 w-5 ${color}`} />
                    <span className="text-sm font-semibold text-gray-700">
                      {phase}
                    </span>
                  </div>
                  <span className={labelClass}>{label}</span>
                </div>

                <h3 className="mb-2 text-base font-semibold text-gray-900">
                  {title}
                </h3>
                <p className="mb-5 text-sm text-gray-500 leading-relaxed">
                  {description}
                </p>

                <ul className="space-y-2">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-gray-600">
                      {status === "complete" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-gray-300" />
                      )}
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
