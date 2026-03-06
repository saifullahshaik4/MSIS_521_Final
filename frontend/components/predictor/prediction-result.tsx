"use client";

import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Info,
} from "lucide-react";
import { formatNumber } from "@/lib/utils";
import type { CampaignInput, PredictionOutput } from "@/types/api";

interface PredictionResultProps {
  result: PredictionOutput;
  input: CampaignInput;
}

export function PredictionResult({ result, input }: PredictionResultProps) {
  const sales = result.predicted_product_sales;
  const isHighSales = sales >= 2000;
  const isMidSales = sales >= 1000 && sales < 2000;

  const salesLabel = isHighSales
    ? "Strong"
    : isMidSales
    ? "Moderate"
    : "Low";

  const salesColor = isHighSales
    ? "text-brand"
    : isMidSales
    ? "text-amber-600"
    : "text-red-500";

  const salesBg = isHighSales
    ? "bg-forest-50 border-forest-200"
    : isMidSales
    ? "bg-amber-50 border-amber-200"
    : "bg-red-50 border-red-200";

  return (
    <div className="animate-slide-up space-y-5">
      {/* Primary KPI */}
      <div className={`rounded-2xl border p-6 ${salesBg}`}>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-card">
            <BarChart3 className={`h-6 w-6 ${salesColor}`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-500">
              Predicted Product Sales
            </p>
            <p className={`text-4xl font-extrabold tracking-tight ${salesColor}`}>
              {formatNumber(sales)}
            </p>
            <span className={`badge mt-2 ${isHighSales ? "badge-green" : isMidSales ? "badge-amber" : "bg-red-100 text-red-700"}`}>
              {salesLabel} forecast
            </span>
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          This{" "}
          <strong>
            {input.campaign_type} on {input.platform}
          </strong>{" "}
          with a{" "}
          <strong>
            {input.influencer_category}
          </strong>{" "}
          influencer running for{" "}
          <strong>{input.campaign_duration_days} days</strong> is predicted to
          generate approximately{" "}
          <strong>{formatNumber(sales)} product sales</strong> based on
          historical campaign patterns.
        </p>
      </div>

      {/* Campaign summary */}
      <div className="card p-5">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Campaign Summary
        </h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
          {[
            { label: "Platform", value: input.platform },
            { label: "Category", value: input.influencer_category },
            { label: "Type", value: input.campaign_type },
            {
              label: "Engagements",
              value: formatNumber(input.engagements),
            },
            {
              label: "Est. Reach",
              value: formatNumber(input.estimated_reach),
            },
            { label: "Duration", value: `${input.campaign_duration_days} days` },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-sm font-semibold text-gray-800">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Model info */}
      <div className="card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
          <Info className="h-4 w-4 text-brand" />
          Prediction Details
        </div>
        <div className="flex flex-wrap gap-3">
          <span className="badge-gray">
            Model: {result.model_name}
          </span>
          <span className="badge-gray">Target: {result.target}</span>
          <span className="badge-green">Phase 1 — Structured Data</span>
        </div>
      </div>

      {/* Disclaimers */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-amber-800">
              Interpretation notes
            </p>
            {result.notes.map((note, i) => (
              <p key={i} className="flex items-start gap-1.5 text-xs text-amber-700">
                <ChevronRight className="mt-0.5 h-3 w-3 shrink-0" />
                {note}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
