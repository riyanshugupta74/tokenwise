import {
  ArrowDownRight,
  Bell,
  Clock,
  DatabaseZap,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import type { AnalysisResult } from '../types';
import { formatCurrency } from '../utils/calculator';
import { MetricCard } from './MetricCard';
import { ModelComparisonTable } from './ModelComparisonTable';
import { SavingsChart } from './SavingsChart';

interface ReportSummaryProps {
  result: AnalysisResult;
}

export function ReportSummary({ result }: ReportSummaryProps) {
  const showLimitedSavings = result.potentialMonthlySavings < 50;
  const committed20Pct = result.optimizedMonthlySpend * 0.2;

  return (
    <div className="space-y-8">
      {/* Main Savings Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Current Monthly Spend"
          value={formatCurrency(result.currentMonthlySpend)}
          sublabel="Illustrative baseline"
        />
        <MetricCard
          label="Optimized Monthly Spend"
          value={formatCurrency(result.optimizedMonthlySpend)}
          sublabel="After recommended levers"
        />
        <MetricCard
          label="Monthly Savings"
          value={formatCurrency(result.potentialMonthlySavings)}
          highlight="emerald"
          badge={`-${Math.round(result.savingsPercentage)}%`}
          icon={<TrendingDown className="h-4 w-4 text-emerald-600" />}
          sublabel="Illustrative monthly reduction"
        />
        <MetricCard
          label="Annual Savings"
          value={formatCurrency(result.annualSavings)}
          highlight="emerald"
          sublabel="Projected 12-month impact"
        />
      </div>

      {/* Honest < $50/mo message */}
      {showLimitedSavings && (
        <div className="rounded-[14px] border border-blue-200 bg-blue-50/60 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-blue-950">
                Your workloads are already efficient — savings may be limited
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-blue-900/80">
                Estimated savings are below $50/month. Because your current models and
                settings are already cost-effective, further savings may be small.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cost Breakdown Table */}
      <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
        <div className="border-b border-gray-100 pb-4">
          <h3 className="text-base font-semibold text-[#111827]">
            Cost Breakdown by Workload
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Illustrative monthly spend and savings per workload
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-medium text-gray-500">
                <th className="pb-3 pr-4">Workload</th>
                <th className="pb-3 pr-4">Current Provider / Model</th>
                <th className="pb-3 pr-4">Recommended Provider / Model</th>
                <th className="pb-3 pr-4">Current Cost</th>
                <th className="pb-3 pr-4">Optimized Cost</th>
                <th className="pb-3 pr-4">Monthly Savings</th>
                <th className="pb-3">Savings %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {result.workloadResults.map((wl) => {
                const pct =
                  wl.currentMonthlyCost > 0
                    ? Math.round((wl.monthlySavings / wl.currentMonthlyCost) * 100)
                    : 0;
                return (
                  <tr key={wl.workloadId} className="hover:bg-gray-50/70">
                    <td className="py-3.5 pr-4 font-medium text-[#111827]">
                      {wl.workloadLabel}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-gray-600">
                      {wl.currentModel.providerName} · {wl.currentModel.name}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-emerald-700">
                      {wl.recommendedModel.providerName} · {wl.recommendedModel.name}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-gray-700">
                      {formatCurrency(wl.currentMonthlyCost)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-[#111827]">
                      {formatCurrency(wl.optimizedMonthlyCost)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-emerald-700">
                      {formatCurrency(wl.monthlySavings)}
                    </td>
                    <td className="py-3.5">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-emerald-700">
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4 Optimization Recommendations */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Optimization Recommendations
          </h3>
          <p className="text-xs text-gray-500">
            Four actionable levers based on your workload configuration
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-[14px] border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowDownRight className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm font-semibold text-[#111827]">
                  A. Model Downgrade
                </h4>
              </div>
              <span className="font-mono text-sm font-semibold text-emerald-700">
                {formatCurrency(result.breakdown.modelDowngrade)}/mo
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              When your quality requirement allows it (e.g. Basic or Balanced), switching
              from frontier models to faster, lower-cost models preserves task accuracy
              at a fraction of the token price.
            </p>
          </div>

          <div className="rounded-[14px] border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DatabaseZap className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm font-semibold text-[#111827]">
                  B. Prompt Caching
                </h4>
              </div>
              <span className="font-mono text-sm font-semibold text-emerald-700">
                {formatCurrency(result.breakdown.promptCaching)}/mo
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              Caching repeated system prompts, few-shot examples, and shared context
              prefixes helps you avoid paying full input-token prices for identical
              content sent across requests.
            </p>
          </div>

          <div className="rounded-[14px] border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm font-semibold text-[#111827]">
                  C. Batch Processing
                </h4>
              </div>
              <span className="font-mono text-sm font-semibold text-emerald-700">
                {formatCurrency(result.breakdown.batchPricing)}/mo
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              Routing non-urgent requests (such as nightly classification or offline
              summarization) to asynchronous batch APIs can significantly reduce per-token
              costs.
            </p>
          </div>

          <div className="rounded-[14px] border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <h4 className="text-sm font-semibold text-[#111827]">
                  D. Committed Capacity (20% illustrative)
                </h4>
              </div>
              <span className="font-mono text-sm font-semibold text-blue-700">
                ~{formatCurrency(committed20Pct)}/mo
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              An illustrative 20% volume discount on your optimized spend. This option is
              suitable only when your monthly usage is predictable and the commitment is
              justified.
            </p>
          </div>
        </div>
      </div>

      {/* Optimization Impact Chart */}
      <SavingsChart
        breakdown={result.breakdown}
        currentSpend={result.currentMonthlySpend}
        optimizedSpend={result.optimizedMonthlySpend}
      />

      {/* Top Three Model Alternatives */}
      <ModelComparisonTable workloadResults={result.workloadResults} />
    </div>
  );
}
