import Link from "next/link";
import { ArrowRight, BarChart2, Layers, TableProperties, FlaskConical } from "lucide-react";

const capabilities = [
  {
    icon: BarChart2,
    badge: "Live Demo",
    title: "Campaign Performance Predictor",
    description:
      "Enter campaign details — platform, category, type, engagements, reach, duration — and receive an ML-powered prediction of expected product sales.",
    href: "/predictor",
    cta: "Open Predictor",
    highlight: true,
  },
  {
    icon: TableProperties,
    badge: "Live Demo",
    title: "Scenario Comparison",
    description:
      "Build and compare up to 10 campaign scenarios side-by-side. Identify which configuration is predicted to drive the most sales before you spend.",
    href: "/compare",
    cta: "Compare Scenarios",
    highlight: false,
  },
  {
    icon: FlaskConical,
    badge: "Transparency",
    title: "Model Insights",
    description:
      "Inspect the underlying ML model — evaluation metrics, model selection rationale, feature breakdown, and honest performance caveats.",
    href: "/insights",
    cta: "View Insights",
    highlight: false,
  },
  {
    icon: Layers,
    badge: "Methodology",
    title: "Project Methodology",
    description:
      "Follow the full project narrative: from the business problem and dataset, through the ML pipeline, to the current prototype and future roadmap.",
    href: "/methodology",
    cta: "Read More",
    highlight: false,
  },
];

export function Capabilities() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <span className="badge-green mb-3 inline-flex">What You Can Do</span>
          <h2 className="text-3xl font-bold text-gray-900">
            Current Prototype Capabilities
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-500">
            Phase 1 delivers a fully functional ML prediction layer. Each
            feature below is live and connected to the backend.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {capabilities.map(
            ({ icon: Icon, badge, title, description, href, cta, highlight }) => (
              <div
                key={title}
                className={`card-hover p-6 ${
                  highlight
                    ? "border-2 border-brand bg-gradient-to-br from-forest-50 to-white"
                    : ""
                }`}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      highlight ? "bg-brand text-white" : "bg-forest-50 text-brand"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={highlight ? "badge-green" : "badge-gray"}
                  >
                    {badge}
                  </span>
                </div>
                <h3 className="mb-2 text-base font-semibold text-gray-900">
                  {title}
                </h3>
                <p className="mb-5 text-sm text-gray-500 leading-relaxed">
                  {description}
                </p>
                <Link
                  href={href}
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                    highlight
                      ? "text-brand hover:text-brand-dark"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
