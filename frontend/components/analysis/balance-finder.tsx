"use client";

import { useState } from "react";
import { Scale, Play, Crown, Info } from "lucide-react";
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ZAxis, Cell,
} from "recharts";
import { api } from "@/lib/api";
import { generateBalanceFinderCombos, type RankedResult } from "@/lib/combos";
import { formatNumber } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ErrorBanner } from "@/components/ui/error-banner";

interface BalanceResult extends RankedResult {
  efficiencyScore: number;  // predicted_sales per 1K reach
  dailySales: number;       // predicted_sales per campaign day
  balanceScore: number;     // weighted composite
}

export function BalanceFinder() {
  const [engagements, setEngagements] = useState(25000);
  const [estimatedReach, setEstimatedReach] = useState(100000);
  const [duration, setDuration] = useState(14);
  // Sliders for weighting the two objectives
  const [salesWeight, setSalesWeight] = useState(60); // % weight on raw sales
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<BalanceResult[]>([]);

  const reachWeight = 100 - salesWeight; // remaining % on efficiency

  async function run() {
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const { combos, labels } = generateBalanceFinderCombos(
        engagements, estimatedReach, duration
      );
      const { predictions } = await api.predictBatch(combos);

      const raw = predictions.map((p, i) => {
        const sales = p.predicted_product_sales;
        const efficiency = estimatedReach > 0 ? (sales / estimatedReach) * 1000 : 0;
        const daily = duration > 0 ? sales / duration : 0;
        return {
          platform: labels[i].platform,
          category: labels[i].category,
          campaignType: labels[i].campaignType,
          predictedSales: sales,
          estimatedReach,
          engagements,
          durationDays: duration,
          efficiencyScore: efficiency,
          dailySales: daily,
          balanceScore: 0,
          rank: 0,
        } satisfies BalanceResult;
      });

      // Normalise sales and efficiency to 0-100, then compute weighted balance score
      const maxSales = Math.max(...raw.map((r) => r.predictedSales));
      const maxEff = Math.max(...raw.map((r) => r.efficiencyScore));

      const scored: BalanceResult[] = raw
        .map((r) => {
          const normSales = maxSales > 0 ? (r.predictedSales / maxSales) * 100 : 0;
          const normEff = maxEff > 0 ? (r.efficiencyScore / maxEff) * 100 : 0;
          const balanceScore =
            (salesWeight / 100) * normSales + (reachWeight / 100) * normEff;
          return { ...r, balanceScore };
        })
        .sort((a, b) => b.balanceScore - a.balanceScore)
        .map((r, i) => ({ ...r, rank: i + 1 }));

      setResults(scored);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed.");
    } finally {
      setLoading(false);
    }
  }

  const top20 = results.slice(0, 20);
  const scatterData = results.map((r) => ({
    x: r.predictedSales,
    y: r.efficiencyScore,
    z: r.balanceScore,
    label: `${r.platform} / ${r.category}`,
    rank: r.rank,
  }));

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Scale className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-semibold text-gray-700">
            Balance Reach Efficiency and Expected Sales
          </h3>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Find the option that best balances raw predicted sales against
          reach efficiency (sales per 1,000 audience reached). Use the
          weighting slider to control which objective matters more to you.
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
              onChange={(e) => setEstimatedReach(Number(e.target.value))} min={1000} />
          </div>
          <div>
            <label className="label">Duration (days)</label>
            <input type="number" className="input-field" value={duration}
              onChange={(e) => setDuration(Number(e.target.value))} min={1} />
          </div>
        </div>

        {/* Balance slider */}
        <div className="mt-5 rounded-xl bg-gray-50 p-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700">Balance Weighting</span>
            <span className="text-xs text-gray-400">
              Sales {salesWeight}% · Efficiency {reachWeight}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-blue-600 w-20 text-right">
              Reach<br/>Efficiency
            </span>
            <input
              type="range" min={0} max={100} step={5}
              value={salesWeight}
              onChange={(e) => setSalesWeight(Number(e.target.value))}
              className="flex-1 accent-brand"
            />
            <span className="text-xs font-medium text-brand w-16">
              Max<br/>Sales
            </span>
          </div>
          <p className="mt-2 text-xs text-gray-400">
            Slide right to prioritise raw predicted sales. Slide left to prioritise
            how efficiently each setup converts reach into sales.
          </p>
        </div>

        <button onClick={run} disabled={loading} className="btn-primary mt-5">
          {loading ? (
            <><Spinner size="sm" className="text-white" /> Analysing 450 combos…</>
          ) : (
            <><Play className="h-4 w-4" /> Find Best Balanced Setup</>
          )}
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {results.length > 0 && (
        <>
          {/* Winner */}
          <div className="rounded-2xl border-2 border-brand bg-forest-50 p-5">
            <div className="flex items-start gap-3">
              <Crown className="mt-0.5 h-6 w-6 text-brand shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  Best Balanced Option
                </p>
                <p className="text-xl font-bold text-gray-900">
                  {results[0].platform} · {results[0].category} · {results[0].campaignType}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Balance Score</p>
                    <p className="text-lg font-bold text-brand">
                      {results[0].balanceScore.toFixed(1)}/100
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Predicted Sales</p>
                    <p className="text-lg font-bold text-gray-800">
                      {formatNumber(results[0].predictedSales)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Sales per 1K Reach</p>
                    <p className="text-lg font-bold text-gray-800">
                      {results[0].efficiencyScore.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scatter plot — sales vs efficiency */}
          <div className="card p-6">
            <h3 className="mb-1 text-sm font-semibold text-gray-700">
              Sales vs. Reach Efficiency — All Combinations
            </h3>
            <div className="mb-4 flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400" />
              <p className="text-xs text-gray-400">
                Top-right = high sales AND high efficiency. Darker dots = higher balance score.
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" dataKey="x" name="Predicted Sales"
                  tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false}
                  label={{ value: "Predicted Sales", position: "insideBottom", offset: -2, fontSize: 11, fill: "#9CA3AF" }} />
                <YAxis type="number" dataKey="y" name="Sales per 1K Reach"
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false}
                  label={{ value: "Sales / 1K Reach", angle: -90, position: "insideLeft", fontSize: 11, fill: "#9CA3AF" }} />
                <ZAxis type="number" dataKey="z" range={[20, 120]} />
                <Tooltip
                  content={({ payload }) => {
                    if (!payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-lg text-xs max-w-[180px]">
                        <p className="font-semibold text-gray-800">{d?.label}</p>
                        <p className="text-gray-500">Predicted sales: {formatNumber(d?.x)}</p>
                        <p className="text-gray-500">Sales/1K reach: {Number(d?.y).toFixed(2)}</p>
                        <p className="text-brand font-bold">Balance score: {Number(d?.z).toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="#2D7D52">
                  {scatterData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.rank === 1 ? "#1a5c3a" : entry.rank <= 10 ? "#2D7D52" : "#88d4b0"}
                      fillOpacity={entry.rank <= 10 ? 0.9 : 0.4}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Top 20 table */}
          <div className="card overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-700">
                Top 20 — Best Balanced Options
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Balance score = {salesWeight}% sales + {reachWeight}% efficiency (normalised 0–100)
              </p>
            </div>
            <div className="overflow-x-auto max-h-[440px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-gray-50">
                  <tr>
                    {["Rank", "Platform", "Category", "Type", "Predicted Sales", "Sales/1K Reach", "Balance Score", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {top20.map((r) => (
                    <tr key={`${r.platform}-${r.category}-${r.campaignType}`}
                      className={r.rank === 1 ? "bg-forest-50" : "hover:bg-gray-50"}>
                      <td className="px-4 py-2.5 text-xs font-bold text-gray-400">#{r.rank}</td>
                      <td className="px-4 py-2.5 font-medium text-gray-800">{r.platform}</td>
                      <td className="px-4 py-2.5 text-gray-600">{r.category}</td>
                      <td className="px-4 py-2.5 text-gray-500 text-xs">{r.campaignType}</td>
                      <td className="px-4 py-2.5 font-semibold text-gray-800">{formatNumber(r.predictedSales)}</td>
                      <td className="px-4 py-2.5 text-gray-700">{r.efficiencyScore.toFixed(2)}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-gray-100">
                            <div
                              className="h-1.5 rounded-full bg-brand"
                              style={{ width: `${Math.min(r.balanceScore, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-brand">
                            {r.balanceScore.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        {r.rank === 1 && <span className="badge-green">Best</span>}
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
