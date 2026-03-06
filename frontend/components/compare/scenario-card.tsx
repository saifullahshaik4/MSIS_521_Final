"use client";

import { X } from "lucide-react";
import { CampaignForm } from "@/components/predictor/campaign-form";
import type { CampaignInput } from "@/types/api";

interface ScenarioCardProps {
  index: number;
  name: string;
  onNameChange: (name: string) => void;
  onSubmit: (data: CampaignInput) => void;
  onRemove: () => void;
  canRemove: boolean;
  loading?: boolean;
}

export function ScenarioCard({
  index,
  name,
  onNameChange,
  onSubmit,
  onRemove,
  canRemove,
  loading,
}: ScenarioCardProps) {
  return (
    <div className="card p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white">
            {index + 1}
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-gray-800 focus:border-gray-200 focus:outline-none focus:ring-1 focus:ring-brand/20"
            placeholder={`Scenario ${index + 1}`}
          />
        </div>
        {canRemove && (
          <button
            onClick={onRemove}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            title="Remove scenario"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <CampaignForm
        onSubmit={onSubmit}
        loading={loading}
        submitLabel="Save Scenario"
        defaultValues={
          index === 0
            ? {
                platform: "Instagram",
                influencer_category: "Fashion",
                campaign_type: "Sponsored Post",
                engagements: 25000,
                estimated_reach: 120000,
                campaign_duration_days: 14,
              }
            : index === 1
            ? {
                platform: "TikTok",
                influencer_category: "Fitness",
                campaign_type: "Brand Awareness",
                engagements: 80000,
                estimated_reach: 500000,
                campaign_duration_days: 7,
              }
            : undefined
        }
      />
    </div>
  );
}
