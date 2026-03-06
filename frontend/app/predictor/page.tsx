"use client";

import { useState } from "react";
import { BarChart2, Lightbulb } from "lucide-react";
import { CampaignForm } from "@/components/predictor/campaign-form";
import { PredictionResult } from "@/components/predictor/prediction-result";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { PageHeader } from "@/components/ui/page-header";
import { api } from "@/lib/api";
import type { CampaignInput, PredictionOutput } from "@/types/api";

export default function PredictorPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionOutput | null>(null);
  const [lastInput, setLastInput] = useState<CampaignInput | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(data: CampaignInput) {
    setLoading(true);
    setError(null);
    setResult(null);
    setLastInput(data);
    try {
      const prediction = await api.predict(data);
      setResult(prediction);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        badge="Live Demo"
        title="Campaign Performance Predictor"
        subtitle="Enter campaign details below and receive an ML-powered forecast of expected product sales based on 150,000 historical influencer campaigns."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Form panel */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <BarChart2 className="h-4 w-4 text-brand" />
              Campaign Parameters
            </div>
            <CampaignForm onSubmit={handleSubmit} loading={loading} />
          </div>

          {/* Tip */}
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-start gap-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <p className="text-xs text-blue-700 leading-relaxed">
                <strong>Demo tip:</strong> Try varying the platform and
                influencer category to see how predictions shift. Use the{" "}
                <a href="/compare" className="underline font-medium">
                  Compare page
                </a>{" "}
                to test multiple scenarios side-by-side.
              </p>
            </div>
          </div>
        </div>

        {/* Result panel */}
        <div className="lg:col-span-3">
          {error && (
            <ErrorBanner message={error} className="mb-4" />
          )}

          {result && lastInput ? (
            <PredictionResult result={result} input={lastInput} />
          ) : (
            !error && (
              <div className="card h-full min-h-[400px] flex items-center justify-center">
                <EmptyState
                  icon={BarChart2}
                  title="No prediction yet"
                  description="Fill in the campaign form on the left and click 'Predict Campaign Performance' to see results here."
                />
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
