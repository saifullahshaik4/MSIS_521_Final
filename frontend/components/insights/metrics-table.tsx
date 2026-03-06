import { Crown } from "lucide-react";
import type { EvaluationResponse } from "@/types/api";

interface MetricsTableProps {
  data: EvaluationResponse;
}

export function MetricsTable({ data }: MetricsTableProps) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-gray-100 px-6 py-4">
        <h3 className="text-sm font-semibold text-gray-700">
          Model Comparison — Test Set Evaluation
        </h3>
        <p className="mt-0.5 text-xs text-gray-400">
          30,000 held-out test rows · 20% of total dataset
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {["Model", "MAE ↓", "RMSE ↓", "R² ↑", ""].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-xs font-semibold text-gray-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.all_models.map((m) => {
              const isBest = m.model_name === data.best_model;
              return (
                <tr
                  key={m.model_name}
                  className={isBest ? "bg-forest-50" : "hover:bg-gray-50"}
                >
                  <td className="px-5 py-3.5 font-medium text-gray-800">
                    {m.model_name}
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">
                    {m.mae.toFixed(1)}
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">
                    {m.rmse.toFixed(1)}
                  </td>
                  <td
                    className={`px-5 py-3.5 font-semibold ${
                      m.r2 < 0 ? "text-red-500" : "text-brand"
                    }`}
                  >
                    {m.r2.toFixed(4)}
                  </td>
                  <td className="px-5 py-3.5">
                    {isBest && (
                      <span className="badge-green inline-flex items-center gap-1">
                        <Crown className="h-3 w-3" />
                        Selected
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Performance interpretation */}
      <div className="border-t border-gray-100 bg-amber-50 px-6 py-4">
        <p className="text-xs text-amber-800 leading-relaxed">
          <strong>Performance note:</strong> All R² values are near zero or
          negative, indicating the structured campaign features (platform,
          category, type, engagement, reach, duration) have{" "}
          <strong>weak predictive power</strong> for product sales alone. This
          is expected for Phase 1 and does not mean the prototype is broken —
          it means the current dataset lacks the richer content signals needed
          for high-accuracy prediction. Phase 2 will add semantic text matching
          to address this.
        </p>
      </div>
    </div>
  );
}
