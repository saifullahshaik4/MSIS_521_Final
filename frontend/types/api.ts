// ── Backend API type definitions ─────────────────────────────────────────────
// Aligned 1:1 with backend/app/core/schemas.py

// ── Request types ─────────────────────────────────────────────────────────────

export interface CampaignInput {
  platform: string;
  influencer_category: string;
  campaign_type: string;
  engagements: number;
  estimated_reach: number;
  campaign_duration_days: number;
  start_date?: string | null;
  end_date?: string | null;
}

export interface BatchCampaignInput {
  campaigns: CampaignInput[];
}

// ── Response types ────────────────────────────────────────────────────────────

export interface PredictionOutput {
  predicted_product_sales: number;
  model_name: string;
  target: string;
  feature_summary: Record<string, unknown>;
  notes: string[];
}

export interface BatchPredictionOutput {
  predictions: PredictionOutput[];
  count: number;
}

export interface ModelInfoResponse {
  model_name: string;
  target_variable: string;
  features_used: string[];
  training_timestamp: string | null;
  dataset_shape: { rows: number; columns: number } | null;
  preprocessing_notes: string[];
  artifact_paths: Record<string, string>;
  business_context: string;
}

export interface ModelMetrics {
  model_name: string;
  mae: number;
  rmse: number;
  r2: number;
}

export interface EvaluationResponse {
  best_model: string;
  selection_rule: string;
  all_models: ModelMetrics[];
  performance_notes: string[];
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
}

export interface FeatureImportanceResponse {
  model_name: string;
  supported: boolean;
  features: FeatureImportanceItem[];
  note?: string;
}

export interface HealthResponse {
  status: string;
  service: string;
}

// ── UI-only types ─────────────────────────────────────────────────────────────

export interface ScenarioResult {
  id: string;
  name: string;
  input: CampaignInput;
  prediction: PredictionOutput | null;
  error?: string;
}
