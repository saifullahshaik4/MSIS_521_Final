/**
 * Combination generators for the Analysis tools.
 *
 * All 4 analysis tabs work by calling POST /predict/batch with a
 * programmatically generated grid of campaign inputs, then sorting /
 * ranking the results to answer a specific business question.
 *
 * The backend caps batch size at 500 rows.
 */

import type { CampaignInput } from "@/types/api";
import {
  PLATFORMS,
  INFLUENCER_CATEGORIES,
  CAMPAIGN_TYPES,
} from "@/lib/utils";

// ── Config ────────────────────────────────────────────────────────────────────

// Subset of campaign types used when we need to cap total rows
const TOP_CAMPAIGN_TYPES = [
  "Sponsored Post",
  "Product Launch",
  "Brand Awareness",
  "Giveaway",
  "Reel",
] as const;

// ── Tab 1: Reach Matcher ──────────────────────────────────────────────────────
// Given a user's target reach, sweep all platform × category combos
// at exactly that reach level. Answers: "which setup performs best at my reach?"

export function generateReachMatcherCombos(
  targetReach: number,
  engagements: number,
  durationDays: number
): { combos: CampaignInput[]; labels: ComboLabel[] } {
  const combos: CampaignInput[] = [];
  const labels: ComboLabel[] = [];

  for (const platform of PLATFORMS) {
    for (const category of INFLUENCER_CATEGORIES) {
      combos.push({
        platform,
        influencer_category: category,
        campaign_type: "Sponsored Post", // fixed to keep focused
        engagements,
        estimated_reach: targetReach,
        campaign_duration_days: durationDays,
      });
      labels.push({ platform, category, campaignType: "Sponsored Post" });
    }
  }

  return { combos, labels }; // 6 × 15 = 90 rows
}

// ── Tab 2: Platform × Category Performance ───────────────────────────────────
// Sweep all platform × category pairs with user-supplied campaign parameters.
// Answers: "which category/platform combinations perform best?"

export function generatePlatformCategoryGrid(
  campaignType: string,
  engagements: number,
  estimatedReach: number,
  durationDays: number
): { combos: CampaignInput[]; labels: ComboLabel[] } {
  const combos: CampaignInput[] = [];
  const labels: ComboLabel[] = [];

  for (const platform of PLATFORMS) {
    for (const category of INFLUENCER_CATEGORIES) {
      combos.push({
        platform,
        influencer_category: category,
        campaign_type: campaignType,
        engagements,
        estimated_reach: estimatedReach,
        campaign_duration_days: durationDays,
      });
      labels.push({ platform, category, campaignType });
    }
  }

  return { combos, labels }; // 6 × 15 = 90 rows
}

// ── Tab 3: Sales Maximizer ────────────────────────────────────────────────────
// Sweep all platform × category × top 5 campaign types.
// Answers: "which combination is likely to maximize predicted sales?"

export function generateSalesMaximizerCombos(
  engagements: number,
  estimatedReach: number,
  durationDays: number
): { combos: CampaignInput[]; labels: ComboLabel[] } {
  const combos: CampaignInput[] = [];
  const labels: ComboLabel[] = [];

  for (const platform of PLATFORMS) {
    for (const category of INFLUENCER_CATEGORIES) {
      for (const campaignType of TOP_CAMPAIGN_TYPES) {
        combos.push({
          platform,
          influencer_category: category,
          campaign_type: campaignType,
          engagements,
          estimated_reach: estimatedReach,
          campaign_duration_days: durationDays,
        });
        labels.push({ platform, category, campaignType });
      }
    }
  }

  return { combos, labels }; // 6 × 15 × 5 = 450 rows — within 500 limit
}

// ── Tab 4: Balance Finder ─────────────────────────────────────────────────────
// Same sweep as Tab 3, but results are ranked by efficiency =
// predicted_sales / (estimated_reach / 1000)  →  sales per 1K reach.
// Answers: "which option best balances reach and expected outcome?"

export function generateBalanceFinderCombos(
  engagements: number,
  estimatedReach: number,
  durationDays: number
): { combos: CampaignInput[]; labels: ComboLabel[] } {
  // Uses identical grid; ranking is done in the component
  return generateSalesMaximizerCombos(engagements, estimatedReach, durationDays);
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ComboLabel {
  platform: string;
  category: string;
  campaignType: string;
}

export interface RankedResult {
  rank: number;
  platform: string;
  category: string;
  campaignType: string;
  predictedSales: number;
  estimatedReach: number;
  engagements: number;
  durationDays: number;
  // Tab 4 extras
  efficiencyScore?: number; // sales per 1K reach
  dailySales?: number;      // sales per day
}
