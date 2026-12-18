import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeftRight } from 'lucide-react';
import type { WorkloadAnalysisLine } from '../types';
import { formatCurrency } from '../utils/calculator';

interface ModelComparisonTableProps {
  workloadResults: WorkloadAnalysisLine[];
}

export function ModelComparisonTable({ workloadResults }: ModelComparisonTableProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const activeWorkload = workloadResults[selectedIndex] ?? workloadResults[0];

  if (!activeWorkload) return null;

  const visibleOptions = showAll
    ? activeWorkload.topOptions
    : activeWorkload.topOptions.slice(0, 3);

  return (
    <div className="rounded-[14px] border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Top Three Model Alternatives
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Illustrative comparison of recommended alternatives for each workload
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {workloadResults.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {workloadResults.map((wl, idx) => (
                <button
                  key={wl.workloadId}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    idx === selectedIndex
                      ? 'bg-[#111827] text-white'
                      : 'border border-gray-200 bg-[#FAFAFA] text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {wl.workloadLabel}
                </button>
              ))}
            </div>
          )}

          <Link
            to={`/compare-models?workloadId=${encodeURIComponent(activeWorkload.workloadId)}`}
            state={{ workloadId: activeWorkload.workloadId }}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#111827] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-gray-800"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
            Compare Models
          </Link>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs font-medium text-gray-500">
              <th className="pb-3 pr-4">Model</th>
              <th className="pb-3 pr-4">Provider</th>
              <th className="pb-3 pr-4">Est. Cost</th>
              <th className="pb-3 pr-4">Quality Tier</th>
              <th className="pb-3 pr-4">Best Use Case</th>
              <th className="pb-3">Reason for Recommendation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visibleOptions.map((opt) => (
              <tr
                key={opt.model.id}
                className={opt.isTopPick ? 'bg-emerald-50/30' : 'hover:bg-gray-50/70'}
              >
                <td className="py-3.5 pr-4 font-medium text-[#111827]">
                  <div className="flex items-center gap-1.5">
                    {opt.model.name}
                    {opt.isTopPick && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        Top Pick
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-gray-600">{opt.model.providerName}</td>
                <td className="py-3.5 pr-4 font-mono font-medium text-[#111827]">
                  {formatCurrency(opt.estimatedMonthlyCost)}/mo
                </td>
                <td className="py-3.5 pr-4">
                  <span className="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-xs text-gray-700">
                    {opt.model.qualityTier}
                  </span>
                </td>
                <td className="py-3.5 pr-4 text-xs text-gray-600">
                  {opt.model.strengths.slice(0, 2).join(', ')}
                </td>
                <td className="py-3.5 text-xs text-gray-600">{opt.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activeWorkload.topOptions.length > 3 && (
        <div className="mt-4 flex justify-center border-t border-gray-100 pt-3">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="rounded-lg border border-gray-200 bg-[#FAFAFA] px-4 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
          >
            {showAll
              ? 'Show top 3'
              : `See all (${activeWorkload.topOptions.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
