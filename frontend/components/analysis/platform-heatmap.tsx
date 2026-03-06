"use client";

import { useState } from "react";
import { LayoutGrid, Play } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
} from "recharts";
import { api } from "@/lib/api";
import { generatePlatformCategoryGrid, type RankedResult } from "@/lib/combos";
import { formatNumber, CAMPAIGN_TYPES, PLATFORMS, INFLUENCER_CATEGORIES } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { ErrorBanner } from "@/components/ui/error-banner";

const PLATFORM_COLORS: Record<string, string> = {
  Instagram: "#E1306C",
  TikTok: "#000000",
  YouTube: "#FF0000",
  Twitter: "#1DA1F2",
  Facebook: "#1877F2",
  LinkedIn: "#0A66C2",
};

export function PlatformHeatmap() {
  const [campaignType, setCampaignType] = useState("Sponsored Post");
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
      const { combos, labels } = generatePlatformCategoryGrid(
        campaignType, engagements, estimatedReach, duration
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

  // Best category per platform for the grouped chart
  const bestByPlatform = PLATFORMS.map((platform) => {
    const platformResults = results.filter((r) => r.platform === platform);
    const best = platformResults[0]; // already sorted by sales
    return {
      platform,
      bestSales: best?.predictedSales ?? 0,
      bestCategory: best?.category ?? "—",
      fill: PLATFORM_COLORS[platform] ?? "#2D7D52",
    };
  }).filter((p) => p.bestSales > 0);

  // Per-category averages
  const avgByCategory = INFLUENCER_CATEGORIES.map((cat) => {
    const catResults = results.filter((r) => r.category === cat);
    const avg = catResults.length
      ? catResults.reduce((s, r) => s + r.predictedSales, 0) / catResults.length
      : 0;
    return { category: cat, avgSales: avg };
  })
    .filter((c) => c.avgSales > 0)
    .sort((a, b) => b.avgSales - a.avgSales);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card p-6">
        <div className="mb-4 flex items-center gap-2">
          <LayoutGrid className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-semibold text-gray-700">
            Platform × Category Performance Grid
          </h3>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Set your campaign parameters and the tool runs all 90 platform ×
          category combinations, showing which pairings tend to perform best.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="label">Campaign Type</label>
            <select className="input-field" value={campaignType}
              onChange={(e) => setCampaignType(e.target.value)}>
              {CAMPAIGN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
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
            <><Spinner size="sm" className="text-white" /> Analysing 90 combos…</>
          ) : (
            <><Play className="h-4 w-4" /> Analyse All Platform × Category Combos</>
          )}
        </button>
      </div>

      {error && <ErrorBanner message={error} />}

      {results.length > 0 && (
        <>
          {/* Best per platform */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Best Predicted Sales by Platform
              <span className="ml-2 text-xs font-normal text-gray-400">
                (top category shown)
              </span>
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={bestByPlatform}
                margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="platform" tick={{ fontSize: 12, fill: "#374151" }}
                  axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = bestByPlatform.find(
                      (b) => b.platform === payload[0]?.payload?.platform
                    );
                    return (
                      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-lg text-xs">
                        <p className="font-semibold">{d?.platform}</p>
                        <p className="text-gray-500">Best category: {d?.bestCategory}</p>
                        <p className="text-brand font-bold">
                          {formatNumber(d?.bestSales ?? 0)} predicted sales
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="bestSales" radius={[6, 6, 0, 0]}>
                  {bestByPlatform.map((entry) => (
                    <Cell key={entry.platform} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Best categories (avg across platforms) */}
          <div className="card p-6">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">
              Average Predicted Sales by Influencer Category
              <span className="ml-2 text-xs font-normal text-gray-400">
                (averaged across all platforms)
              </span>
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={avgByCategory} layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 130 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => formatNumber(v)}
                  tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category"
                  tick={{ fontSize: 11, fill: "#374151" }} axisLine={false} tickLine={false} width={125} />
                <Tooltip formatter={(v) => [formatNumber(Number(v)), "Avg Predicted Sales"]}
                  contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }} />
                <Bar dataKey="avgSales" radius={[0, 4, 4, 0]}>
                  {avgByCategory.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? "#2D7D52" : "#88d4b0"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Full ranked table */}
          <div className="card overflow-hidden">
            <div className="border-b border-gray-100 px-6 py-4">
              <h3 className="text-sm font-semibold text-gray-700">Full Rankings — All 90 Combinations</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Campaign type: {campaignType} · Reach: {formatNumber(estimatedReach)}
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
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: PLATFORM_COLORS[r.platform] ?? "#ccc" }} />
                          <span className="font-medium text-gray-800">{r.platform}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">{r.category}</td>
                      <td className="px-4 py-2.5 font-bold text-gray-800">{formatNumber(r.predictedSales)}</td>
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
