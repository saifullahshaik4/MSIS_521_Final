"use client";

import { useState } from "react";
import { Target, Play, Crown } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { api } from "@/lib/api";
import { generateReachMatcherCombos, type RankedResult } from "@/lib/combos";
import { formatNumber } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ErrorBanner } from "@/components/ui/error-banner";

export function ReachMatcher() {
  const [targetReach, setTargetReach] = useState(100000);
  const [engagements, setEngagements] = useState(25000);
  const [duration, setDuration] = useState(14);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RankedResult[]>([]);

  async function run() {
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const { combos, labels } = generateReachMatcherCombos(targetReach, engagements, duration);
      const { predictions } = await api.predictBatch(combos);

      const ranked: RankedResult[] = predictions
        .map((p, i) => ({
          rank: 0,
          platform: labels[i].platform,
          category: labels[i].category,
          campaignType: labels[i].campaignType,
          predictedSales: p.predicted_product_sales,
          estimatedReach: targetReach,
          engagements,
          durationDays: duration,
        }))
        .sort((a, b) => b.predictedSales - a.predictedSales)
        .map((r, i) => ({ ...r, rank: i + 1 }));

      setResults(ranked);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed.");
    } finally {
      setLoading(false);
    }
  }

  const top10 = results.slice(0, 10);
  const chartData = top10.map((r) => ({
    name: `${r.platform} / ${r.category}`,
    sales: r.predictedSales,
  }));

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Target className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-semibold text-gray-700">
            Set Your Target Reach
          </h3>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Enter your campaign reach budget. The tool sweeps all 90 platform ×
          influencer category combinations at that reach level and ranks which
          setup predicts the highest product sales.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Target Estimated Reach</label>
            <input
              type="number"
              className="input-field"
              value={targetReach}
              onChange={(e) => setTargetReach(Number(e.target.value))}
              min={1000}
              step={10000}
            />
          </div>
          <div>
            <label className="label">Engagements</label>
            <input
              type="number"
              className="input-field"
              value={engagements}
              onChange={(e) => setEngagements(Number(e.target.value))}
              min={0}
            />
          </div>
          <div>
            <label className="label">Duration (days)</label>
            <input
              type="number"
              className="input-field"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              min={1}
            />
          </div>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="btn-primary mt-5"
        >
          {loading ? (
            <><Spinner size="sm" className="text-white" /> Analysing 90 combos…</>
          ) : (
            <><Play className="h-4 w-4" /> Find Best Setup for This Reach</>
          )}
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {results.length > 0 && (
        <>
          {/* Winner callout */}
          <div className="rounded-2xl border-2 border-brand bg-forest-50 p-5">
            <div className="flex items-center gap-3">
              <Crown className="h-6 w-6 text-brand" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  Best match for {formatNumber(targetReach)} reach
                </p>
                <p className="text-xl font-bold text-gray-900">
                  {results[0].platform} · {results[0].category}
                </p>
                <p className="text-sm text-gray-500">
                  Predicted sales:{" "}
                  <strong className="text-brand">
                    {formatNumber(results[0].predictedSales)}
                  </strong>
                </p>
              </div>
            </div>
          </div>

          {/* Chart — top 10 */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Top 10 Platform × Category Combos
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 160 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name"
                  tick={{ fontSize: 11, fill: "#374151" }} axisLine={false} tickLine={false} width={155} />
                <Tooltip formatter={(v) => [formatNumber(Number(v)), "Predicted Sales"]}
                  contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }} />
                <Bar dataKey="sales" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? "#2D7D52" : "#88d4b0"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Full table */}
          <div className="card overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-700">
                All Results — Ranked by Predicted Sales
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                90 combinations · Fixed reach: {formatNumber(targetReach)}
              </p>
            </div>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50">
                  <tr>
                    {["Rank", "Platform", "Category", "Predicted Sales", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {results.map((r) => (
                    <tr key={`${r.platform}-${r.category}`}
                      className={r.rank === 1 ? "bg-forest-50" : "hover:bg-gray-50"}>
                      <td className="px-4 py-2.5 text-xs font-bold text-gray-400">#{r.rank}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-800">{r.platform}</td>
                      <td className="px-4 py-2.5 text-gray-600">{r.category}</td>
                      <td className="px-4 py-2.5 font-bold text-gray-800">
                        {formatNumber(r.predictedSales)}
                      </td>
                      <td className="px-4 py-2.5">
                        {r.rank === 1 && <span className="badge-green">Best</span>}
                        {r.rank <= 3 && r.rank > 1 && <span className="badge-amber">Top 3</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
