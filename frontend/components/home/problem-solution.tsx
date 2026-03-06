import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Search,
  ThumbsDown,
  Zap,
} from "lucide-react";

const problems = [
  {
    icon: Search,
    title: "Manual Discovery",
    description:
      "Marketing teams spend dozens of hours scrolling platforms to find influencers — with no systematic way to evaluate fit.",
  },
  {
    icon: DollarSign,
    title: "Vanity Metric Bias",
    description:
      "Decisions are driven by follower counts rather than genuine brand-content alignment or predicted campaign outcomes.",
  },
  {
    icon: ThumbsDown,
    title: "Poor Campaign ROI",
    description:
      "Without data-driven selection, brands frequently partner with influencers whose audiences don't convert — wasting budget.",
  },
];

const solutions = [
  {
    icon: Zap,
    title: "ML-Powered Forecasting",
    description:
      "Enter campaign parameters and receive instant predictions of expected product sales — trained on 150,000 real campaigns.",
  },
  {
    icon: CheckCircle2,
    title: "Scenario Comparison",
    description:
      "Compare multiple campaign configurations side-by-side before committing budget. Make evidence-based decisions.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent AI",
    description:
      "Full model transparency: see evaluation metrics, feature influences, and honest performance caveats — not a black box.",
  },
];

export function ProblemSolution() {
  return (
    <section className="bg-surface py-20">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section header */}
        <div className="mb-14 text-center">
          <span className="badge-amber mb-3 inline-flex">The Challenge</span>
          <h2 className="text-3xl font-bold text-gray-900">
            Influencer marketing is{" "}
            <span className="text-red-500">broken</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Brands are leaving money on the table by choosing influencers based
            on gut feel and follower counts instead of data-backed performance
            signals.
          </p>
        </div>

        {/* Problems */}
        <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {problems.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="card rounded-2xl border-red-100 p-6"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <Icon className="h-5 w-5 text-red-500" />
              </div>
              <h3 className="mb-2 text-base font-semibold text-gray-900">
                {title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="mb-14 flex items-center gap-4">
          <div className="h-px flex-1 bg-gray-200" />
          <div className="flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-4 py-1.5 text-sm font-semibold text-forest-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            The Influencer Matchmaker Solution
          </div>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        {/* Solutions */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {solutions.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50">
                <Icon className="h-5 w-5 text-brand" />
              </div>
              <h3 className="mb-2 text-base font-semibold text-gray-900">
                {title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
