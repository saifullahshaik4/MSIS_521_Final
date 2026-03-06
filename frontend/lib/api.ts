import type {
  BatchCampaignInput,
  BatchPredictionOutput,
  CampaignInput,
  EvaluationResponse,
  FeatureImportanceResponse,
  HealthResponse,
  ModelInfoResponse,
  PredictionOutput,
} from "@/types/api";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

// ── Generic fetch wrapper ─────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${BASE_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(
      "Unable to connect to the backend. Please verify the API server is running at " +
        BASE_URL
    );
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// ── API methods ───────────────────────────────────────────────────────────────

export const api = {
  health(): Promise<HealthResponse> {
    return apiFetch<HealthResponse>("/health");
  },

  predict(campaign: CampaignInput): Promise<PredictionOutput> {
    return apiFetch<PredictionOutput>("/predict", {
      method: "POST",
      body: JSON.stringify(campaign),
    });
  },

  predictBatch(campaigns: CampaignInput[]): Promise<BatchPredictionOutput> {
    const body: BatchCampaignInput = { campaigns };
    return apiFetch<BatchPredictionOutput>("/predict/batch", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  modelInfo(): Promise<ModelInfoResponse> {
    return apiFetch<ModelInfoResponse>("/model/info");
  },

  evaluation(): Promise<EvaluationResponse> {
    return apiFetch<EvaluationResponse>("/model/evaluation");
  },

  featureImportance(): Promise<FeatureImportanceResponse> {
    return apiFetch<FeatureImportanceResponse>("/model/feature-importance");
  },
};
