"use client";

import { useState } from "react";
import { Target, LayoutGrid, TrendingUp, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { ReachMatcher } from "@/components/analysis/reach-matcher";
import { PlatformHeatmap } from "@/components/analysis/platform-heatmap";
import { SalesMaximizer } from "@/components/analysis/sales-maximizer";
import { BalanceFinder } from "@/components/analysis/balance-finder";

const TABS = [
  {
    id: "reach",
    label: "Reach Matcher",
    shortLabel: "Reach",
    icon: Target,
    description: "Which setup best matches a target reach?",
  },
  {
    id: "heatmap",
    label: "Platform × Category",
    shortLabel: "Heatmap",
    icon: LayoutGrid,
    description: "Which category/platform combos perform best?",
  },
  {
    id: "maximize",
    label: "Sales Maximizer",
    shortLabel: "Maximize",
    icon: TrendingUp,
    description: "Which option maximizes predicted sales?",
  },
  {
    id: "balance",
    label: "Balance Finder",
    shortLabel: "Balance",
    icon: Scale,
    description: "Which option best balances reach and outcome?",
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = useState<TabId>("reach");

  const active = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        badge="AI Analysis Suite"
        title="Campaign Analysis Tools"
        subtitle="Four data-driven tools to evaluate and compare campaign strategies before launch — all powered by the prediction model."
      />

      {/* Tab bar */}
      <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm">
        <div className="grid grid-cols-2 gap-1 md:grid-cols-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-col items-start rounded-xl px-4 py-3 text-left transition-all",
                  isActive
                    ? "bg-brand text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-gray-400")} />
                  <span className="text-sm font-semibold truncate">{tab.label}</span>
                </div>
                <span className={cn("text-xs leading-snug", isActive ? "text-green-100" : "text-gray-400")}>
                  {tab.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active tab content */}
      <div>
        {activeTab === "reach" && <ReachMatcher />}
        {activeTab === "heatmap" && <PlatformHeatmap />}
        {activeTab === "maximize" && <SalesMaximizer />}
        {activeTab === "balance" && <BalanceFinder />}
      </div>
    </div>
  );
}
