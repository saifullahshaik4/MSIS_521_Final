import Link from "next/link";
import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand">
              <Leaf className="h-3.5 w-3.5 text-white" />
            </div>
            <div>
              <span className="text-sm font-bold text-gray-800">
                Influencer Matchmaker
              </span>
              <span className="ml-2 text-xs text-gray-400">
                MSIS 521 Final Project
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-400">
            <Link href="/predictor" className="hover:text-gray-600 transition-colors">
              Predictor
            </Link>
            <Link href="/insights" className="hover:text-gray-600 transition-colors">
              Model Insights
            </Link>
            <Link href="/methodology" className="hover:text-gray-600 transition-colors">
              Methodology
            </Link>
          </div>

          <p className="text-xs text-gray-400">
            Phase 1 — Campaign Performance Prediction
          </p>
        </div>
      </div>
    </footer>
  );
}
