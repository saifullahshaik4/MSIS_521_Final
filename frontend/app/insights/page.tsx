"use client";

import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";
import { ModelInfoCard } from "@/components/insights/model-info-card";
import { MetricsTable } from "@/components/insights/metrics-table";
import { FeatureImportanceChart } from "@/components/insights/feature-importance-chart";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { ErrorBanner } from "@/components/ui/error-banner";
import { api } from "@/lib/api";
import type {
  EvaluationResponse,
  FeatureImportanceResponse,
  ModelInfoResponse,
} from "@/types/api";

export default function InsightsPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);
  const [featureImportance, setFeatureImportance] =
    useState<FeatureImportanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [info, eval_, fi] = await Promise.all([
          api.modelInfo(),
          api.evaluation(),
          api.featureImportance(),
        ]);
        setModelInfo(info);
        setEvaluation(eval_);
        setFeatureImportance(fi);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load model data."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        badge="Model Transparency"
        title="Model Insights"
        subtitle="Inspect the underlying ML pipeline — model selection rationale, evaluation metrics across all candidate models, feature breakdown, and honest performance caveats."
      />

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
          <span className="ml-3 text-gray-500">Loading model data…</span>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      {!loading && !error && modelInfo && evaluation && featureImportance && (
        <div className="space-y-8">
          {/* Model overview */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Model Overview
            </h2>
            <ModelInfoCard data={modelInfo} />
          </section>

          {/* Evaluation metrics */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Evaluation Metrics
            </h2>
            <MetricsTable data={evaluation} />
          </section>

          {/* Feature importance */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Feature Importance
            </h2>
            <FeatureImportanceChart data={featureImportance} />
          </section>

          {/* Limitations */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-gray-800">
              Limitations & Next Steps
            </h2>
            <div className="card p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Current Limitations
                  </h3>
                  <ul className="space-y-2.5 text-sm text-gray-600">
                    {(modelInfo.artifact_paths
                      ? [
                          "Dataset contains structured campaign metadata only — no influencer bios or text content.",
                          "Negative / near-zero R² confirms structured features alone are weakly predictive of product sales.",
                          "Phase 1 predictions are directional estimates, not production-grade forecasts.",
                          "No personalization to EcoTrail's specific brand profile in current model.",
                        ]
                      : []
                    ).map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-red-400">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Phase 2 Improvements
                  </h3>
                  <ul className="space-y-2.5 text-sm text-gray-600">
                    {[
                      "Ingest influencer bios, post captions, and hashtags as text features.",
                      "Generate Sentence-BERT embeddings for semantic brand-content matching.",
                      "Combine structured predictions with cosine similarity scores.",
                      "Build weighted hybrid ranking: performance × content fit.",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 text-brand">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
