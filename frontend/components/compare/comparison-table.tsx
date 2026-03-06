import { Crown, TrendingDown, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import type { ScenarioResult } from "@/types/api";

interface ComparisonTableProps {
  scenarios: ScenarioResult[];
}

export function ComparisonTable({ scenarios }: ComparisonTableProps) {
  const withResults = scenarios.filter((s) => s.prediction !== null);
  if (withResults.length === 0) return null;

  const maxSales = Math.max(
    ...withResults.map((s) => s.prediction!.predicted_product_sales)
  );
  const minSales = Math.min(
    ...withResults.map((s) => s.prediction!.predicted_product_sales)
  );

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-gray-100 px-6 py-4">
        <h3 className="text-sm font-semibold text-gray-700">
          Results Summary
        </h3>
        <p className="mt-0.5 text-xs text-gray-400">
          {withResults.length} scenario
          {withResults.length !== 1 ? "s" : ""} compared
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              {[
                "#",
                "Scenario",
                "Platform",
                "Category",
                "Type",
                "Engagements",
                "Reach",
                "Duration",
                "Predicted Sales",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {scenarios.map((scenario, idx) => {
              const sales = scenario.prediction?.predicted_product_sales;
              const isBest = sales === maxSales;
              const isWorst = withResults.length > 1 && sales === minSales;

              return (
                <tr
                  key={scenario.id}
                  className={`transition-colors hover:bg-gray-50 ${
                    isBest ? "bg-forest-50" : ""
                  }`}
                >
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">
                    {scenario.name}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {scenario.input.platform}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {scenario.input.influencer_category}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {scenario.input.campaign_type}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatNumber(scenario.input.engagements)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatNumber(scenario.input.estimated_reach)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {scenario.input.campaign_duration_days}d
                  </td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">
                    {scenario.prediction ? (
                      <span
                        className={
                          isBest
                            ? "text-brand"
                            : isWorst
                            ? "text-red-500"
                            : "text-gray-800"
                        }
                      >
                        {formatNumber(sales!)}
                      </span>
                    ) : scenario.error ? (
                      <span className="text-xs text-red-400">Error</span>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {isBest && withResults.length > 1 && (
                      <span className="badge-green inline-flex items-center gap-1">
                        <Crown className="h-3 w-3" />
                        Best
                      </span>
                    )}
                    {isWorst && withResults.length > 1 && (
                      <span className="badge bg-red-100 text-red-600 inline-flex items-center gap-1">
                        <TrendingDown className="h-3 w-3" />
                        Lowest
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
