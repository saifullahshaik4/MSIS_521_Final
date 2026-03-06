"use client";

import { useState } from "react";
import { TrendingUp, Play, Crown, Trophy } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { api } from "@/lib/api";
import { generateSalesMaximizerCombos, type RankedResult } from "@/lib/combos";
import { formatNumber } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ErrorBanner } from "@/components/ui/error-banner";

const PODIUM_COLORS = ["#2D7D52", "#4eb888", "#88d4b0"];

export function SalesMaximizer() {
  const [engagements, setEngagements] = useState(25000);
  const [estimatedReach, setEstimatedReach] = useState(100000);
  const [duration, setDuration] = useState(14);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RankedResult[]>([]);

  async function run() {
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const { combos, labels } = generateSalesMaximizerCombos(
        engagements, estimatedReach, duration
      );
      const { predictions } = await api.predictBatch(combos);

      const ranked: RankedResult[] = predictions
        .map((p, i) => ({
          rank: 0,
          platform: labels[i].platform,
          category: labels[i].category,
          campaignType: labels[i].campaignType,
          predictedSales: p.predicted_product_sales,
          estimatedReach,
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

  const top20 = results.slice(0, 20);
  const podium = results.slice(0, 3);
  const chartData = top20.map((r) => ({
    name: `${r.platform.slice(0, 2)} / ${r.category.slice(0, 6)} / ${r.campaignType.split(" ")[0]}`,
    sales: r.predictedSales,
  }));

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-semibold text-gray-700">
            Find the Combination That Maximizes Sales
          </h3>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Set your campaign budget parameters. The tool sweeps all 450
          combinations of platform × influencer category × campaign type and
          surfaces which setup is predicted to generate the most product sales.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Engagements</label>
            <input type="number" className="input-field" value={engagements}
              onChange={(e) => setEngagements(Number(e.target.value))} min={0} />
          </div>
          <div>
            <label className="label">Estimated Reach</label>
            <input type="number" className="input-field" value={estimatedReach}
              onChange={(e) => setEstimatedReach(Number(e.target.value))} min={0} />
          </div>
          <div>
            <label className="label">Duration (days)</label>
            <input type="number" className="input-field" value={duration}
              onChange={(e) => setDuration(Number(e.target.value))} min={1} />
          </div>
        </div>
        <button onClick={run} disabled={loading} className="btn-primary mt-5">
          {loading ? (
            <><Spinner size="sm" className="text-white" /> Analysing 450 combos…</>
          ) : (
            <><Play className="h-4 w-4" /> Find Sales-Maximizing Setup</>
          )}
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {results.length > 0 && (
        <>
          {/* Podium */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {podium.map((r, i) => (
              <div
                key={`${r.platform}-${r.category}-${r.campaignType}`}
                className="card p-5"
                style={{ borderTop: `3px solid ${PODIUM_COLORS[i]}` }}
              >
                <div className="mb-3 flex items-center gap-2">
                  {i === 0 ? (
                    <Crown className="h-5 w-5 text-brand" />
                  ) : (
                    <Trophy className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    #{r.rank} {i === 0 ? "— Winner" : ""}
                  </span>
                </div>
                <p className="font-bold text-gray-900">{r.platform}</p>
                <p className="text-sm text-gray-500">{r.category}</p>
                <p className="text-xs text-gray-400">{r.campaignType}</p>
                <p className="mt-3 text-2xl font-extrabold"
                  style={{ color: PODIUM_COLORS[i] }}>
                  {formatNumber(r.predictedSales)}
                </p>
                <p className="text-xs text-gray-400">predicted sales</p>
              </div>
            ))}
          </div>

          {/* Bar chart — top 20 */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Top 20 Combinations — Predicted Sales
            </h3>
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={chartData} layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 175 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name"
                  tick={{ fontSize: 10, fill: "#374151" }} axisLine={false} tickLine={false} width={170} />
                <Tooltip formatter={(v) => [formatNumber(Number(v)), "Predicted Sales"]}
                  contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }} />
                <Bar dataKey="sales" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i}
                      fill={i < 3 ? PODIUM_COLORS[i] : "#d1fae5"}
                      opacity={i < 3 ? 1 : 0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Full leaderboard */}
          <div className="card overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-700">
                Full Leaderboard — 450 Combinations
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Platform × Category × Campaign Type · Sorted by predicted sales
              </p>
            </div>
            <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50">
                  <tr>
                    {["Rank", "Platform", "Category", "Campaign Type", "Predicted Sales", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {results.map((r) => (
                    <tr key={`${r.platform}-${r.category}-${r.campaignType}`}
                      className={r.rank <= 3 ? "bg-forest-50" : "hover:bg-gray-50"}>
                      <td className="px-4 py-2.5 text-xs font-bold text-gray-400">#{r.rank}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-800">{r.platform}</td>
                      <td className="px-4 py-2.5 text-gray-600">{r.category}</td>
                      <td className="px-4 py-2.5 text-gray-500">{r.campaignType}</td>
                      <td className="px-4 py-2.5 font-bold text-gray-800">{formatNumber(r.predictedSales)}</td>
                      <td className="px-4 py-2.5">
                        {r.rank === 1 && <span className="badge-green flex items-center gap-1"><Crown className="h-3 w-3" /> Best</span>}
                        {r.rank === 2 && <span className="badge-amber">2nd</span>}
                        {r.rank === 3 && <span className="badge-gray">3rd</span>}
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
