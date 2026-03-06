"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import {
  CAMPAIGN_TYPES,
  INFLUENCER_CATEGORIES,
  PLATFORMS,
} from "@/lib/utils";
import type { CampaignInput } from "@/types/api";

const schema = z
  .object({
    platform: z.string().min(1, "Select a platform"),
    influencer_category: z.string().min(1, "Select a category"),
    campaign_type: z.string().min(1, "Select a campaign type"),
    engagements: z.coerce
      .number({ invalid_type_error: "Enter a number" })
      .nonnegative("Must be ≥ 0"),
    estimated_reach: z.coerce
      .number({ invalid_type_error: "Enter a number" })
      .nonnegative("Must be ≥ 0"),
    campaign_duration_days: z.coerce
      .number({ invalid_type_error: "Enter a number" })
      .int("Must be a whole number")
      .positive("Must be > 0"),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.start_date && data.end_date && data.start_date >= data.end_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end_date"],
        message: "End date must be after start date",
      });
    }
  });

export type CampaignFormData = z.infer<typeof schema>;

interface CampaignFormProps {
  onSubmit: (data: CampaignInput) => void;
  loading?: boolean;
  defaultValues?: Partial<CampaignFormData>;
  submitLabel?: string;
}

export function CampaignForm({
  onSubmit,
  loading = false,
  defaultValues,
  submitLabel = "Predict Campaign Performance",
}: CampaignFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CampaignFormData>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ?? {
      platform: "Instagram",
      influencer_category: "Fashion",
      campaign_type: "Sponsored Post",
      engagements: 25000,
      estimated_reach: 120000,
      campaign_duration_days: 14,
    },
  });

  function submit(data: CampaignFormData) {
    const payload: CampaignInput = {
      ...data,
      start_date: data.start_date || null,
      end_date: data.end_date || null,
    };
    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      {/* Row 1 – categoricals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Platform</label>
          <select className="input-field" {...register("platform")}>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errors.platform && (
            <p className="mt-1 text-xs text-red-500">{errors.platform.message}</p>
          )}
        </div>

        <div>
          <label className="label">Influencer Category</label>
          <select className="input-field" {...register("influencer_category")}>
            {INFLUENCER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.influencer_category && (
            <p className="mt-1 text-xs text-red-500">
              {errors.influencer_category.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Campaign Type</label>
          <select className="input-field" {...register("campaign_type")}>
            {CAMPAIGN_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.campaign_type && (
            <p className="mt-1 text-xs text-red-500">
              {errors.campaign_type.message}
            </p>
          )}
        </div>
      </div>

      {/* Row 2 – numeric metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Engagements</label>
          <input
            type="number"
            placeholder="e.g. 25000"
            className="input-field"
            {...register("engagements")}
          />
          {errors.engagements && (
            <p className="mt-1 text-xs text-red-500">{errors.engagements.message}</p>
          )}
        </div>

        <div>
          <label className="label">Estimated Reach</label>
          <input
            type="number"
            placeholder="e.g. 120000"
            className="input-field"
            {...register("estimated_reach")}
          />
          {errors.estimated_reach && (
            <p className="mt-1 text-xs text-red-500">
              {errors.estimated_reach.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Duration (days)</label>
          <input
            type="number"
            placeholder="e.g. 14"
            className="input-field"
            {...register("campaign_duration_days")}
          />
          {errors.campaign_duration_days && (
            <p className="mt-1 text-xs text-red-500">
              {errors.campaign_duration_days.message}
            </p>
          )}
        </div>
      </div>

      {/* Row 3 – optional dates */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">
            Start Date{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            type="date"
            className="input-field"
            {...register("start_date")}
          />
        </div>
        <div>
          <label className="label">
            End Date{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            type="date"
            className="input-field"
            {...register("end_date")}
          />
          {errors.end_date && (
            <p className="mt-1 text-xs text-red-500">{errors.end_date.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full justify-center py-3 text-sm"
      >
        {loading ? (
          <>
            <Spinner size="sm" className="text-white" />
            Running prediction…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {submitLabel}
          </>
        )}
      </button>
    </form>
  );
}
