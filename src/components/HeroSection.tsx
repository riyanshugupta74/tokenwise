import { Link } from 'react-router-dom';
import { ArrowRight, TrendingDown, Layers, CheckCircle2 } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-gray-200/80 bg-[#FAFAFA] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              LLM FinOps &amp; Cost Intelligence
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[#111827] sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
              Stop Overpaying for AI APIs.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
              Discover how much your LLM workloads could save with smarter model
              selection, prompt caching, batch processing and intelligent routing.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/analyze"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#111827] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-gray-800"
              >
                Analyze My AI Costs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-gray-200 bg-white px-6 py-3.5 text-sm font-medium text-gray-700 shadow-2xs transition-colors hover:bg-gray-50 hover:text-[#111827]"
              >
                See How It Works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                No API keys required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Results in under 60 seconds
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                6 major providers modeled
              </span>
              {/* Mini Model Switch Callout */}
              <div className="mt-5 flex items-center justify-between rounded-[10px] border border-gray-100 bg-[#FAFAFA] px-3.5 py-2.5 text-xs">
                <span className="text-gray-500">Top Recommendation</span>
                <span className="font-medium text-[#111827]">
                  GPT-4o <span className="text-gray-400">→</span>{' '}
                  <span className="text-emerald-700">GPT-4o mini + Caching</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right visual: Illustrative Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-[14px] border border-gray-200/90 bg-white p-5 shadow-[0_12px_36px_-12px_rgba(17,24,39,0.08)] sm:p-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    Optimization Preview
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111827]">
                    Production AI Workloads
                  </p>
                </div>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                  Illustrative
                </span>
              </div>

              {/* 3 Hero Metrics */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-[10px] border border-gray-100 bg-[#FAFAFA] p-3.5">
                  <p className="text-xs text-gray-500">Monthly LLM Spend</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-[#111827]">
                    $12,450
                  </p>
                </div>
                <div className="rounded-[10px] border border-emerald-200/70 bg-emerald-50/50 p-3.5">
                  <p className="text-xs text-emerald-800">Potential Savings</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <p className="text-xl font-semibold tracking-tight tabular-nums text-emerald-700">
                      38%
                    </p>
                    <span className="inline-flex items-center text-xs font-medium text-emerald-600">
                      <TrendingDown className="mr-0.5 h-3 w-3" />
                      $4,731/mo
                    </span>
                  </div>
                </div>
                <div className="rounded-[10px] border border-gray-100 bg-[#FAFAFA] p-3.5">
                  <p className="text-xs text-gray-500">Providers Supported</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <p className="text-xl font-semibold tracking-tight text-[#111827]">
                      6
                    </p>
                    <Layers className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Mini Optimization Levers */}
              <div className="mt-5 space-y-3">
                <p className="text-xs font-medium text-gray-500">
                  Illustrative Savings Breakdown
                </p>
                {[
                  { label: 'Model right-sizing', amount: '$2,180', pct: '46%', width: 'w-[72%]' },
                  { label: 'Prompt caching', amount: '$1,240', pct: '26%', width: 'w-[48%]' },
                  { label: 'Batch processing', amount: '$790', pct: '17%', width: 'w-[34%]' },
                  { label: 'Intelligent routing', amount: '$521', pct: '11%', width: 'w-[24%]' },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-gray-700">{item.label}</span>
                      <span className="font-mono text-gray-600">
                        {item.amount}{' '}
                        <span className="text-gray-400">({item.pct})</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full bg-emerald-500 ${item.width}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {/* Mini Model Switch Callout */}
              <div className="mt-5 flex items-center justify-between rounded-[10px] border border-gray-100 bg-[#FAFAFA] px-3.5 py-2.5 text-xs">
                <span className="text-gray-500">Top Recommendation</span>
                <span className="font-medium text-[#111827]">
                  GPT-4o <span className="text-gray-400">→</span>{' '}
                  <span className="text-emerald-700">GPT-4o mini + Caching</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
