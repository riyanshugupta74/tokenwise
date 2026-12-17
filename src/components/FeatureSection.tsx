import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  Cpu,
  DatabaseZap,
  Clock,
  GitBranch,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { FAQS, PROVIDERS } from '../data/mockModels';

const PROVIDER_PRICING_URLS: Record<string, string> = {
  openai: 'https://openai.com/api/pricing/',
  anthropic: 'https://www.anthropic.com/pricing',
  google: 'https://ai.google.dev/gemini-api/docs/pricing',
  mistral: 'https://mistral.ai/technology/#pricing',
  deepseek: 'https://api-docs.deepseek.com/quick_start/pricing',
  groq: 'https://groq.com/pricing/',
};

export function FeatureSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const steps = [
    {
      num: '01',
      title: 'Describe your AI workload',
      description:
        'Paste a plain-English description of your AI features or enter your monthly request volume, token sizes, and quality needs.',
    },
    {
      num: '02',
      title: 'Analyze your model costs',
      description:
        'We map your workloads against frontier, balanced, and economy models across 6 major LLM providers.',
    },
    {
      num: '03',
      title: 'Discover optimization opportunities',
      description:
        'Get a clear breakdown of savings from model downgrades, prompt caching, batch pricing, routing, and committed capacity.',
    },
  ];

  const optimizations = [
    {
      icon: ArrowDownRight,
      title: 'Model downgrade',
      description:
        'Identify classification, extraction, and summarization tasks running on frontier models that perform just as well on faster, cheaper tiers.',
    },
    {
      icon: DatabaseZap,
      title: 'Prompt caching',
      description:
        'Calculate savings on repeated system prompts, few-shot examples, and shared RAG context prefixes.',
    },
    {
      icon: Clock,
      title: 'Batch processing',
      description:
        'Shift non-urgent nightly jobs, evaluations, and offline pipelines to 50%-discounted asynchronous batch endpoints.',
    },
    {
      icon: GitBranch,
      title: 'Intelligent routing',
      description:
        'Route simple queries to lightweight models while reserving frontier reasoning for complex edge cases.',
    },
    {
      icon: ShieldCheck,
      title: 'Committed capacity',
      description:
        'Unlock predictable volume discounts and reserved throughput when your monthly spend scales.',
    },
  ];

  return (
    <>
      {/* Trust / Provider Strip */}
      <section className="border-b border-gray-200/80 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-gray-400">
            Models &amp; pricing intelligence across leading providers
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {PROVIDERS.map((provider) => (
              <a
                key={provider.id}
                href={PROVIDER_PRICING_URLS[provider.id] ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-1.5 rounded-[10px] border border-gray-100 bg-[#FAFAFA] px-4 py-3 text-sm font-semibold tracking-tight text-gray-700 transition-colors hover:border-gray-300 hover:bg-white hover:text-[#111827]"
              >
                <span>{provider.name}</span>
                <ExternalLink className="h-3 w-3 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              How it works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              From raw token usage to an actionable savings plan
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.num}
                className="rounded-[12px] border border-gray-200/90 bg-white p-6 shadow-2xs"
              >
                <span className="font-mono text-xs font-semibold text-blue-600">
                  STEP {step.num}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#111827]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optimization Features */}
      <section id="features" className="border-y border-gray-200/80 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Optimization Levers
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              Five ways TokenWise cuts your AI bill
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {optimizations.map((opt) => {
              const Icon = opt.icon;
              return (
                <div
                  key={opt.title}
                  className="rounded-[12px] border border-gray-200/80 bg-[#FAFAFA] p-6 transition-colors hover:border-gray-300"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-[#111827]">
                    <Icon className="h-4 w-4 text-emerald-600" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#111827]">
                    {opt.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {opt.description}
                  </p>
                </div>
              );
            })}

            <div className="flex flex-col justify-between rounded-[12px] border border-gray-200 bg-[#111827] p-6 text-white">
              <div>
                <Cpu className="h-5 w-5 text-emerald-400" />
                <h3 className="mt-4 text-base font-semibold">
                  Ready to model your stack?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-300">
                  Run a free workload analysis and see your illustrative savings breakdown.
                </p>
              </div>
              <Link
                to="/analyze"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300"
              >
                Analyze my LLM costs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Example Savings Comparison */}
      <section id="example-savings" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Illustrative Example
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                Before &amp; after optimization
              </h2>
            </div>
            <span className="inline-flex w-fit rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              Illustrative mock comparison
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Before */}
            <div className="rounded-[12px] border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Before TokenWise
                </span>
                <span className="font-mono text-lg font-semibold text-[#111827]">
                  $12,450 / mo
                </span>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-600">Support Chatbot (GPT-4o)</span>
                  <span className="font-mono font-medium text-gray-900">$6,800</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-gray-600">Ticket Classification (GPT-4o)</span>
                  <span className="font-mono font-medium text-gray-900">$3,250</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">RAG Q&amp;A (Claude 3.5 Sonnet)</span>
                  <span className="font-mono font-medium text-gray-900">$2,400</span>
                </div>
              </div>
            </div>

            {/* After */}
            <div className="rounded-[12px] border border-emerald-200 bg-emerald-50/30 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  After TokenWise
                </span>
                <div className="text-right">
                  <span className="font-mono text-lg font-semibold text-emerald-700">
                    $7,719 / mo
                  </span>
                  <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                    -38%
                  </span>
                </div>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-emerald-100 pb-2.5">
                  <span className="text-gray-700">
                    Support Chatbot (Prompt Caching + Routing)
                  </span>
                  <span className="font-mono font-medium text-emerald-800">$4,420</span>
                </div>
                <div className="flex justify-between border-b border-emerald-100 pb-2.5">
                  <span className="text-gray-700">
                    Ticket Classification (Gemini 2.0 Flash + Batch)
                  </span>
                  <span className="font-mono font-medium text-emerald-800">$1,299</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">
                    RAG Q&amp;A (Claude 3.5 Haiku + Caching)
                  </span>
                  <span className="font-mono font-medium text-emerald-800">$2,000</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why TokenWise vs Alternatives */}
      <section className="border-t border-gray-200/80 bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Built for Speed &amp; Clarity
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827]">
              How TokenWise compares to existing approaches
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[12px] border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Manual Spreadsheets
              </p>
              <p className="mt-2 text-sm font-medium text-[#111827]">
                Slow &amp; error-prone
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Requires manually looking up rate cards across 6+ providers and easily
                double-counts caching and batch discounts.
              </p>
            </div>

            <div className="rounded-[12px] border border-gray-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Provider Dashboards
              </p>
              <p className="mt-2 text-sm font-medium text-[#111827]">
                Single-vendor lock-in
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Shows what you already spent with one vendor—never whether a cheaper
                model from another provider fits your quality tier.
              </p>
            </div>

            <div className="rounded-[12px] border border-emerald-200 bg-emerald-50/40 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                TokenWise
              </p>
              <p className="mt-2 text-sm font-medium text-[#111827]">
                Instant, multi-provider, zero-SDK
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-700">
                Models 6+ providers in 60 seconds with deterministic math, sequential
                lever ordering, and shareable anonymized reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-gray-200/80 bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
            Frequently asked questions
          </h2>

          <div className="mt-10 divide-y divide-gray-200 rounded-[12px] border border-gray-200 bg-[#FAFAFA]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="px-6 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between text-left text-sm font-semibold text-[#111827]"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-gray-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm leading-relaxed text-gray-600">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
