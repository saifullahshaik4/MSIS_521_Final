import { Database, Tag, Cpu, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { ModelInfoResponse } from "@/types/api";

interface ModelInfoCardProps {
  data: ModelInfoResponse;
}

export function ModelInfoCard({ data }: ModelInfoCardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        {
          icon: Cpu,
          label: "Selected Model",
          value: data.model_name,
          sub: "Lowest RMSE among candidates",
        },
        {
          icon: Tag,
          label: "Target Variable",
          value: data.target_variable,
          sub: "Predicted output",
        },
        {
          icon: Database,
          label: "Training Data",
          value: data.dataset_shape
            ? `${(data.dataset_shape.rows / 1000).toFixed(0)}K rows`
            : "—",
          sub: "Historical campaigns",
        },
        {
          icon: Clock,
          label: "Trained",
          value: data.training_timestamp
            ? formatDate(data.training_timestamp)
            : "—",
          sub: "UTC",
        },
      ].map(({ icon: Icon, label, value, sub }) => (
        <div key={label} className="card p-5">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50">
            <Icon className="h-4.5 w-4.5 text-brand" />
          </div>
          <p className="text-xs font-medium text-gray-400">{label}</p>
          <p className="mt-0.5 text-lg font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-400">{sub}</p>
        </div>
      ))}

      {/* Features used */}
      <div className="card col-span-full p-5">
        <h3 className="mb-3 text-sm font-semibold text-gray-700">
          Features Used by the Model
        </h3>
        <div className="flex flex-wrap gap-2">
          {data.features_used.map((f) => (
            <span key={f} className="badge-gray font-mono">
              {f}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs text-gray-400 leading-relaxed">
          {data.business_context}
        </p>
      </div>

      {/* Preprocessing */}
      <div className="card col-span-full p-5">
        <h3 className="mb-3 text-sm font-semibold text-gray-700">
          Preprocessing Pipeline
        </h3>
        <ul className="space-y-2">
          {data.preprocessing_notes.map((note, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-forest-100 text-[10px] font-bold text-brand">
                {i + 1}
              </span>
              {note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
