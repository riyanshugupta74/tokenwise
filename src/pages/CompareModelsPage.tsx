import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  SlidersHorizontal,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { LLMModel, WorkloadLine } from '../types';
import { calculateWorkloadOptimization } from '../utils/costEngine';
import { formatCurrency, formatNumber } from '../utils/calculator';

const WORKLOADS_STORAGE_KEY = 'tokenwise_workloads_v1';

function loadWorkloads(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(WORKLOADS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as WorkloadLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CompareModelsPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [workloads] = useState<WorkloadLine[]>(loadWorkloads);

  const initialId =
    (location.state as { workloadId?: string } | null)?.workloadId ||
    searchParams.get('workloadId') ||
    workloads[0]?.id;

  const [selectedId, setSelectedId] = useState<string | undefined>(initialId);
  const activeWorkload =
    workloads.find((w) => w.id === selectedId) ?? workloads[0] ?? null;

  if (!activeWorkload) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-14">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-[#111827]">
            No workload selected for comparison
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Add your AI workloads in the analyzer first to compare models side by side.
          </p>
          <Link
            to="/analyze"
            className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-[#111827] px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Go to Workload Analyzer
          </Link>
        </div>
      </main>
    );
  }

  const analysis = calculateWorkloadOptimization(activeWorkload);
  const { currentModel, currentMonthlyCost, topOptions } = analysis.line;

  const monthlyInputTokens =
    activeWorkload.requestsPerMonth * activeWorkload.avgInputTokens;
  const monthlyOutputTokens =
    activeWorkload.requestsPerMonth * activeWorkload.avgOutputTokens;

  // Build unique list of models to compare: Current + Top 3 Alternatives
  const comparedModels: {
    model: LLMModel;
    monthlyCost: number;
    savings: number;
    savingsPct: number;
    isCurrent: boolean;
    isRecommended: boolean;
  }[] = [
    {
      model: currentModel,
      monthlyCost: currentMonthlyCost,
      savings: 0,
      savingsPct: 0,
      isCurrent: true,
      isRecommended: false,
    },
    ...topOptions
      .filter((opt) => opt.model.id !== currentModel.id)
      .map((opt) => ({
        model: opt.model,
        monthlyCost: opt.estimatedMonthlyCost,
        savings: opt.estimatedSavings,
        savingsPct: opt.savingsPct,
        isCurrent: false,
        isRecommended: opt.isTopPick,
      })),
  ];

  const chartData = comparedModels.map((item) => ({
    name: item.model.name,
    cost: Math.round(item.monthlyCost),
    color: item.isCurrent ? '#6B7280' : item.isRecommended ? '#059669' : '#2563EB',
  }));

  const capabilityRows: {
    label: string;
    render: (m: LLMModel) => string;
  }[] = [
    { label: 'Provider', render: (m) => m.providerName },
    { label: 'Model name', render: (m) => m.name },
    {
      label: 'Input pricing (per 1M)',
      render: (m) =>
        m.pricingAvailable && m.inputPricePer1M !== null
          ? `$${m.inputPricePer1M.toFixed(2)}`
          : 'Not available',
    },
    {
      label: 'Output pricing (per 1M)',
      render: (m) =>
        m.pricingAvailable && m.outputPricePer1M !== null
          ? `$${m.outputPricePer1M.toFixed(2)}`
          : 'Not available',
    },
    { label: 'Context window', render: (m) => m.contextWindow ?? 'Not available' },
    { label: 'Response quality', render: (m) => m.responseQuality ?? m.qualityTier },
    { label: 'Speed', render: (m) => m.speed ?? 'Not available' },
    { label: 'Coding ability', render: (m) => m.codingAbility ?? 'Not available' },
    { label: 'Reasoning', render: (m) => m.reasoning ?? 'Not available' },
    {
      label: 'Multimodal support',
      render: (m) => m.multimodalSupport ?? 'Not available',
    },
    {
      label: 'Image / Audio / Video pricing',
      render: (m) => {
        if (!m.multimodalSupport) return 'Not available';
        if (m.provider === 'google') {
          return 'Images/Video: standard token rates · Audio: $0.70/1M';
        }
        if (m.id === 'gpt-4o') {
          return 'Images: standard token rates · Audio: $100/$200 per 1M';
        }
        return 'Images: standard token rates';
      },
    },
    {
      label: 'Structured output',
      render: (m) =>
        m.structuredOutput === undefined
          ? 'Not available'
          : m.structuredOutput
            ? 'Supported'
            : 'Not supported',
    },
    {
      label: 'Tool calling',
      render: (m) =>
        m.toolCalling === undefined
          ? 'Not available'
          : m.toolCalling
            ? 'Supported'
            : 'Not supported',
    },
    {
      label: 'Batch support',
      render: (m) =>
        m.supportsBatch && m.batchDiscountPct
          ? `Supported (${m.batchDiscountPct}% off)`
          : m.supportsBatch
            ? 'Supported'
            : 'Not available',
    },
    {
      label: 'Prompt caching',
      render: (m) =>
        m.supportsCaching && m.cachedInputPricePer1M != null
          ? `Supported ($${m.cachedInputPricePer1M}/1M)`
          : m.supportsCaching
            ? 'Supported'
            : 'Not available',
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <Link
              to="/results"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-[#111827]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Results
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              Current Model vs Recommended Alternatives
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Workload: <span className="font-semibold text-gray-800">{activeWorkload.label}</span> ·{' '}
              {formatNumber(monthlyInputTokens)} input tokens/mo ·{' '}
              {formatNumber(monthlyOutputTokens)} output tokens/mo
            </p>
          </div>

          {workloads.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {workloads.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedId(w.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    w.id === activeWorkload.id
                      ? 'bg-[#111827] text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {comparedModels.map((item) => (
            <div
              key={item.model.id}
              className={`flex flex-col justify-between rounded-[14px] border p-5 shadow-2xs ${
                item.isRecommended
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-gray-500">
                    {item.model.providerName}
                  </span>
                  {item.isCurrent && (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                      Current Model
                    </span>
                  )}
                  {item.isRecommended && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Recommended
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-base font-semibold text-[#111827]">
                  {item.model.name}
                </h2>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#111827]">
                  {formatCurrency(item.monthlyCost)}
                  <span className="text-xs font-normal text-gray-500">/mo</span>
                </p>

                {!item.isCurrent && (
                  <p className="mt-1 font-mono text-xs font-medium text-emerald-700">
                    Save {formatCurrency(item.savings)}/mo ({Math.round(item.savingsPct)}%)
                  </p>
                )}
              </div>

              <div className="mt-4 border-t border-gray-100 pt-3">
                <a
                  href={item.model.pricingSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                  View Official Pricing
                  <ExternalLink className="h-3 w-3" />
                </a>
                <p className="mt-0.5 text-[10px] text-gray-400">
                  Verified: {item.model.lastVerifiedDate}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Cost Comparison Chart */}
        <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
          <h3 className="text-base font-semibold text-[#111827]">
            Monthly Cost Comparison
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Estimated monthly cost using identical workload volume and token assumptions
          </p>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#6B7280' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6B7280' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  cursor={{ fill: '#F9FAFB' }}
                  formatter={(val) => [formatCurrency(Number(val)), 'Monthly Cost']}
                />
                <Bar dataKey="cost" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Side-by-Side Comparison Table */}
        <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
          <h3 className="text-base font-semibold text-[#111827]">
            Side-by-Side Model Characteristics
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Unverified capabilities are marked &quot;Not available&quot; rather than estimated.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-3 pr-4 font-medium">Characteristic</th>
                  {comparedModels.map((item) => (
                    <th key={item.model.id} className="py-3 pr-4 font-semibold text-[#111827]">
                      {item.model.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {capabilityRows.map((row) => (
                  <tr key={row.label} className="hover:bg-gray-50/60">
                    <td className="py-3 pr-4 font-medium text-gray-700">{row.label}</td>
                    {comparedModels.map((item) => (
                      <td key={item.model.id} className="py-3 pr-4 text-gray-600">
                        {row.render(item.model)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trade-offs & Demerits vs Current Model */}
        <div className="rounded-[14px] border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h3 className="text-base font-semibold text-amber-950">
              Trade-offs &amp; Limitations vs. {currentModel.name}
            </h3>
          </div>
          <p className="mt-1 text-xs text-amber-900/80">
            Consider these potential drawbacks before switching from your current model:
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {comparedModels
              .filter((item) => !item.isCurrent)
              .map((item) => {
                const demerits: string[] = [];
                if (
                  currentModel.qualityTier === 'Frontier' &&
                  item.model.qualityTier !== 'Frontier'
                ) {
                  demerits.push(
                    `Lower quality tier (${item.model.qualityTier} vs Frontier) — may underperform on complex reasoning or edge cases.`
                  );
                }
                if (currentModel.supportsCaching && !item.model.supportsCaching) {
                  demerits.push('Does not support prompt caching.');
                }
                if (currentModel.supportsBatch && !item.model.supportsBatch) {
                  demerits.push('Does not support 50%-off asynchronous batch pricing.');
                }
                if (
                  (currentModel.multimodalSupport ?? '').includes('Audio') &&
                  !(item.model.multimodalSupport ?? '').includes('Audio')
                ) {
                  demerits.push('No native audio input support.');
                }
                if (demerits.length === 0) {
                  demerits.push(
                    'Different provider ecosystem — requires API key & SDK/endpoint migration and prompt re-testing.'
                  );
                }

                return (
                  <div
                    key={item.model.id}
                    className="rounded-[10px] border border-amber-200/80 bg-white p-4"
                  >
                    <p className="text-xs font-semibold text-[#111827]">
                      {item.model.name} ({item.model.providerName})
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-600">
                      {demerits.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </main>
  );
}
