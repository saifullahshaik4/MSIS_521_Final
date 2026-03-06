import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Leaf,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Background gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-forest-50 via-white to-white"
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-4 py-1.5 text-sm font-medium text-forest-700">
          <Leaf className="h-3.5 w-3.5" />
          Built for EcoTrail Apparel · MSIS 521 Final Project
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-4xl text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
          AI-Powered{" "}
          <span className="text-brand">Influencer Marketing</span>{" "}
          Decision Support
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-500 leading-relaxed">
          Stop guessing. Start forecasting. Influencer Matchmaker uses machine
          learning to predict campaign performance — giving your marketing team
          data-driven confidence in every partnership decision.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/predictor" className="btn-primary px-6 py-3 text-base">
            <Sparkles className="h-4 w-4" />
            Try Campaign Predictor
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/methodology" className="btn-secondary px-6 py-3 text-base">
            How It Works
          </Link>
        </div>

        {/* Stats bar */}
        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 divide-x divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-card">
          {[
            { label: "Training Records", value: "150,000", icon: BarChart3 },
            { label: "ML Models Evaluated", value: "3", icon: Brain },
            { label: "Prediction Target", value: "Product Sales", icon: TrendingUp },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col items-center px-6 py-5">
              <Icon className="mb-2 h-5 w-5 text-brand" />
              <span className="text-xl font-bold text-gray-900">{value}</span>
              <span className="mt-0.5 text-xs text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
