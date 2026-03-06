import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-500">
        <Icon className="h-7 w-7" />
      </div>
      <p className="text-base font-semibold text-gray-700">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-gray-400">{description}</p>
    </div>
  );
}
