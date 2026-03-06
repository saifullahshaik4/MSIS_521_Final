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
import { formatNumber } from "@/lib/utils";
import type { ScenarioResult } from "@/types/api";

interface ComparisonChartProps {
  scenarios: ScenarioResult[];
}

const COLORS = [
  "#2D7D52",
  "#4eb888",
  "#88d4b0",
  "#1a6645",
  "#0b2619",
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#EF4444",
];

export function ComparisonChart({ scenarios }: ComparisonChartProps) {
  const data = scenarios
    .filter((s) => s.prediction !== null)
    .map((s) => ({
      name: s.name,
      sales: s.prediction!.predicted_product_sales,
    }));

  if (data.length === 0) return null;

  const maxSales = Math.max(...data.map((d) => d.sales));

  return (
    <div className="card p-6">
      <h3 className="mb-1 text-sm font-semibold text-gray-700">
        Predicted Sales Comparison
      </h3>
      <p className="mb-5 text-xs text-gray-400">
        Higher bars indicate greater predicted product sales
      </p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={data}
          margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatNumber(v)}
            tick={{ fontSize: 11, fill: "#6B7280" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [
              formatNumber(Number(value)),
              "Predicted Sales",
            ]}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #e5e7eb",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="sales" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={
                  entry.sales === maxSales ? COLORS[0] : COLORS[index % COLORS.length]
                }
                opacity={entry.sales === maxSales ? 1 : 0.65}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
