import { cn } from "@/lib/utils";

interface PageHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  className?: string;
  children?: React.ReactNode;
}

export function PageHeader({
  badge,
  title,
  subtitle,
  className,
  children,
}: PageHeaderProps) {
  return (
    <div className={cn("mb-8", className)}>
      {badge && (
        <span className="badge-green mb-3 inline-flex">
          {badge}
        </span>
      )}
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      {subtitle && (
        <p className="mt-2 text-base text-gray-500 max-w-2xl">{subtitle}</p>
      )}
      {children}
    </div>
  );
}
