import type { OptimizationBreakdownData } from '../types';
import { formatCurrency } from '../utils/calculator';

interface OptimizationBreakdownProps {
  breakdown: OptimizationBreakdownData;
  totalSavings: number;
}

export function OptimizationBreakdown({
  breakdown,
  totalSavings,
}: OptimizationBreakdownProps) {
  const items = [
    {
      title: 'Model downgrade savings',
      description: 'Right-sizing over-provisioned frontier models to balanced or economy tiers.',
      amount: breakdown.modelDowngrade,
      color: 'bg-emerald-600',
    },
    {
      title: 'Prompt caching savings',
      description: 'Discounted input token rates on repeated system prompts and shared context.',
      amount: breakdown.promptCaching,
      color: 'bg-emerald-500',
    },
    {
      title: 'Batch pricing savings',
      description: 'Asynchronous batch API discounts for non-real-time workloads.',
      amount: breakdown.batchPricing,
      color: 'bg-emerald-400',
    },
    {
      title: 'Intelligent routing savings',
      description: 'Routing simpler queries to fast models while preserving frontier quality.',
      amount: breakdown.intelligentRouting,
      color: 'bg-blue-600',
    },
    {
      title: 'Committed capacity savings',
      description: 'Estimated volume commitment discounts for predictable monthly throughput.',
      amount: breakdown.committedCapacity,
      color: 'bg-blue-400',
    },
  ];

  return (
    <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
      <h3 className="text-base font-semibold text-[#111827]">
        Optimization Breakdown
      </h3>
      <p className="mt-0.5 text-xs text-gray-500">
        Five distinct levers contributing to your illustrative monthly savings
      </p>

      <div className="mt-5 space-y-4">
        {items.map((item) => {
          const pct = totalSavings > 0 ? Math.round((item.amount / totalSavings) * 100) : 0;
          return (
            <div key={item.title} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#111827]">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="font-mono text-sm font-semibold text-[#111827]">
                    {formatCurrency(item.amount)}
                  </span>
                  <span className="ml-1.5 text-xs text-gray-400">({pct}%)</span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
