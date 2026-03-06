import { Hero } from "@/components/home/hero";
import { ProblemSolution } from "@/components/home/problem-solution";
import { Capabilities } from "@/components/home/capabilities";
import { Roadmap } from "@/components/home/roadmap";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      <Hero />
      <ProblemSolution />
      <Capabilities />
      <Roadmap />

      {/* Final CTA */}
      <section className="bg-brand py-16 text-center">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-2xl font-bold text-white">
            Ready to forecast your campaign?
          </h2>
          <p className="mt-3 text-forest-200">
            Enter campaign details and get an instant ML-powered prediction of
            expected product sales.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/predictor"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-brand shadow-sm transition-all hover:bg-forest-50"
            >
              <Sparkles className="h-4 w-4" />
              Try Predictor
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/compare"
              className="inline-flex items-center gap-2 rounded-xl border border-forest-400 bg-transparent px-6 py-3 text-base font-semibold text-white transition-all hover:bg-forest-700"
            >
              Compare Scenarios
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
