"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import type { FeatureImportanceResponse } from "@/types/api";

interface FeatureImportanceChartProps {
  data: FeatureImportanceResponse;
}

export function FeatureImportanceChart({ data }: FeatureImportanceChartProps) {
  if (!data.supported || data.features.length === 0) {
    return (
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <div>
            <h3 className="text-sm font-semibold text-gray-700">
              Feature Importance
            </h3>
            <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">
              {data.note ??
                "The selected model (RidgeRegression) does not expose native feature importances. Feature importance is available with tree-based models like Random Forest or Gradient Boosting. In the current evaluation, all models showed near-zero R², making feature importance values unreliable as predictive signals."}
            </p>
            <div className="mt-3 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
              <strong>What this means:</strong> Ridge Regression assigns
              coefficients to each feature, but these are not directly
              comparable as &quot;importance&quot; values. In Phase 2, semantic
              features (embeddings) are expected to provide much stronger and
              more interpretable signal.
            </div>
          </div>
        </div>
      </div>
    );
  }

  const top = data.features.slice(0, 15).reverse();

  return (
    <div className="card p-6">
      <h3 className="mb-1 text-sm font-semibold text-gray-700">
        Feature Importance — {data.model_name}
      </h3>
      <p className="mb-5 text-xs text-gray-400">
        Top features by contribution to prediction
      </p>
      <ResponsiveContainer width="100%" height={top.length * 32 + 20}>
        <BarChart
          data={top}
          layout="vertical"
          margin={{ top: 4, right: 16, bottom: 4, left: 120 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="feature"
            tick={{ fontSize: 11, fill: "#374151" }}
            axisLine={false}
            tickLine={false}
            width={115}
          />
          <Tooltip
            formatter={(v) => [Number(v).toFixed(4), "Importance"]}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #e5e7eb",
              fontSize: 12,
            }}
          />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {top.map((_, i) => (
              <Cell
                key={i}
                fill={i === top.length - 1 ? "#2D7D52" : "#4eb888"}
                opacity={0.7 + (i / top.length) * 0.3}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
