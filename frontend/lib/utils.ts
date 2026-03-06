import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const PLATFORMS = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Twitter",
  "Facebook",
  "LinkedIn",
] as const;

export const INFLUENCER_CATEGORIES = [
  "Fashion",
  "Fitness",
  "Food",
  "Travel",
  "Technology",
  "Beauty",
  "Lifestyle",
  "Gaming",
  "Sports",
  "Finance",
  "Education",
  "Health",
  "Entertainment",
  "Music",
  "Art",
] as const;

export const CAMPAIGN_TYPES = [
  "Sponsored Post",
  "Product Launch",
  "Brand Awareness",
  "Giveaway",
  "Affiliate",
  "Story",
  "Reel",
  "Review",
] as const;

export type Platform = (typeof PLATFORMS)[number];
export type InfluencerCategory = (typeof INFLUENCER_CATEGORIES)[number];
export type CampaignType = (typeof CAMPAIGN_TYPES)[number];
