"use client";

import { useState, useCallback } from "react";
import { Plus, Play, TableProperties } from "lucide-react";
import { ScenarioCard } from "@/components/compare/scenario-card";
import { ComparisonTable } from "@/components/compare/comparison-table";
import { ComparisonChart } from "@/components/compare/comparison-chart";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import type { CampaignInput, ScenarioResult } from "@/types/api";

let nextId = 1;

function makeScenario(index: number): ScenarioResult {
  return {
    id: String(nextId++),
    name: `Scenario ${index + 1}`,
    input: {
      platform: "Instagram",
      influencer_category: "Fashion",
      campaign_type: "Sponsored Post",
      engagements: 25000,
      estimated_reach: 120000,
      campaign_duration_days: 14,
    },
    prediction: null,
  };
}

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<ScenarioResult[]>(() => [
    makeScenario(0),
    makeScenario(1),
  ]);
  const [running, setRunning] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [hasResults, setHasResults] = useState(false);

  // Update a scenario's saved input without clearing predictions
  const saveInput = useCallback(
    (id: string, data: CampaignInput) => {
      setScenarios((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, input: data, prediction: null, error: undefined } : s
        )
      );
    },
    []
  );

  const updateName = useCallback((id: string, name: string) => {
    setScenarios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name } : s))
    );
  }, []);

  const addScenario = useCallback(() => {
    setScenarios((prev) => {
      if (prev.length >= 10) return prev;
      return [...prev, makeScenario(prev.length)];
    });
  }, []);

  const removeScenario = useCallback((id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  async function runComparison() {
    setRunning(true);
    setGlobalError(null);

    try {
      const inputs = scenarios.map((s) => s.input);
      const result = await api.predictBatch(inputs);

      setScenarios((prev) =>
        prev.map((s, i) => ({
          ...s,
          prediction: result.predictions[i] ?? null,
        }))
      );
      setHasResults(true);
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : "Batch prediction failed."
      );
    } finally {
      setRunning(false);
    }
  }

  const withResults = scenarios.filter((s) => s.prediction !== null);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          badge="Batch Analysis"
          title="Campaign Scenario Comparison"
          subtitle="Configure multiple campaign setups, run batch prediction, and compare side-by-side to identify the highest-performing option before launch."
          className="mb-0"
        />
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={addScenario}
            disabled={scenarios.length >= 10}
            className="btn-secondary text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Scenario
          </button>
          <button
            onClick={runComparison}
            disabled={running || scenarios.length === 0}
            className="btn-primary text-sm"
          >
            {running ? (
              <>
                <Spinner size="sm" className="text-white" />
                Running…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run Comparison
              </>
            )}
          </button>
        </div>
      </div>

      {globalError && <ErrorBanner message={globalError} className="mb-6" />}

      {/* Scenario cards */}
      <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {scenarios.map((scenario, index) => (
          <ScenarioCard
            key={scenario.id}
            index={index}
            name={scenario.name}
            onNameChange={(name) => updateName(scenario.id, name)}
            onSubmit={(data) => saveInput(scenario.id, data)}
            onRemove={() => removeScenario(scenario.id)}
            canRemove={scenarios.length > 1}
            loading={running}
          />
        ))}
      </div>

      {/* Results */}
      {hasResults ? (
        withResults.length > 0 ? (
          <div className="space-y-6">
            <ComparisonChart scenarios={scenarios} />
            <ComparisonTable scenarios={scenarios} />
          </div>
        ) : (
          <ErrorBanner message="All predictions failed. Check backend connection." />
        )
      ) : (
        <div className="card">
          <EmptyState
            icon={TableProperties}
            title="No comparison results yet"
            description="Configure your scenarios above and click 'Run Comparison' to see predictions for all scenarios at once."
          />
        </div>
      )}
    </div>
  );
}
