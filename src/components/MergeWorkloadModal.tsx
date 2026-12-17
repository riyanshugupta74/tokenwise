import { useState } from 'react';
import { GitMerge, X } from 'lucide-react';
import type { WorkloadLine } from '../types';
import { formatNumber } from '../utils/calculator';

interface MergeWorkloadModalProps {
  existing: WorkloadLine;
  incoming: WorkloadLine;
  onCancel: () => void;
  onMerge: (merged: WorkloadLine) => void;
}

export function MergeWorkloadModal({
  existing,
  incoming,
  onCancel,
  onMerge,
}: MergeWorkloadModalProps) {
  const [useIncomingLabel, setUseIncomingLabel] = useState(false);
  const [useIncomingModel, setUseIncomingModel] = useState(false);
  const [useIncomingRequests, setUseIncomingRequests] = useState(true);
  const [useIncomingTokens, setUseIncomingTokens] = useState(true);
  const [useIncomingOpt, setUseIncomingOpt] = useState(false);

  const handleSave = () => {
    const merged: WorkloadLine = {
      ...existing,
      label: useIncomingLabel ? incoming.label : existing.label,
      provider: useIncomingModel ? incoming.provider : existing.provider,
      modelId: useIncomingModel ? incoming.modelId : existing.modelId,
      taskType: useIncomingModel ? incoming.taskType : existing.taskType,
      qualityRequirement: useIncomingModel
        ? incoming.qualityRequirement
        : existing.qualityRequirement,
      requestsPerMonth: useIncomingRequests
        ? incoming.requestsPerMonth
        : existing.requestsPerMonth,
      avgInputTokens: useIncomingTokens
        ? incoming.avgInputTokens
        : existing.avgInputTokens,
      avgOutputTokens: useIncomingTokens
        ? incoming.avgOutputTokens
        : existing.avgOutputTokens,
      repeatedPrefixPct: useIncomingOpt
        ? incoming.repeatedPrefixPct
        : existing.repeatedPrefixPct,
      batchEligiblePct: useIncomingOpt
        ? incoming.batchEligiblePct
        : existing.batchEligiblePct,
    };
    onMerge(merged);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="merge-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[14px] border border-gray-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label="Close merge dialog"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <GitMerge className="h-4 w-4" />
          </div>
          <div>
            <h3 id="merge-modal-title" className="text-base font-semibold text-[#111827]">
              Merge Similar Workloads
            </h3>
            <p className="text-xs text-gray-500">
              Choose which values to keep. Request volumes are never added together.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          {/* Name */}
          <div className="rounded-[10px] border border-gray-200 p-3">
            <p className="font-semibold text-gray-800">Workload Name</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={!useIncomingLabel}
                  onChange={() => setUseIncomingLabel(false)}
                />
                <span className="truncate font-medium">{existing.label}</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={useIncomingLabel}
                  onChange={() => setUseIncomingLabel(true)}
                />
                <span className="truncate font-medium">{incoming.label}</span>
              </label>
            </div>
          </div>

          {/* Model & Quality */}
          <div className="rounded-[10px] border border-gray-200 p-3">
            <p className="font-semibold text-gray-800">AI Model &amp; Quality</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={!useIncomingModel}
                  onChange={() => setUseIncomingModel(false)}
                />
                <span>
                  {existing.modelId} ({existing.qualityRequirement})
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={useIncomingModel}
                  onChange={() => setUseIncomingModel(true)}
                />
                <span>
                  {incoming.modelId} ({incoming.qualityRequirement})
                </span>
              </label>
            </div>
          </div>

          {/* Monthly Requests */}
          <div className="rounded-[10px] border border-gray-200 p-3">
            <p className="font-semibold text-gray-800">Monthly AI Requests</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={!useIncomingRequests}
                  onChange={() => setUseIncomingRequests(false)}
                />
                <span className="font-mono">
                  {formatNumber(existing.requestsPerMonth)} / mo
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={useIncomingRequests}
                  onChange={() => setUseIncomingRequests(true)}
                />
                <span className="font-mono">
                  {formatNumber(incoming.requestsPerMonth)} / mo
                </span>
              </label>
            </div>
          </div>

          {/* Tokens */}
          <div className="rounded-[10px] border border-gray-200 p-3">
            <p className="font-semibold text-gray-800">Average Input / Output Tokens</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={!useIncomingTokens}
                  onChange={() => setUseIncomingTokens(false)}
                />
                <span className="font-mono">
                  {formatNumber(existing.avgInputTokens)} in /{' '}
                  {formatNumber(existing.avgOutputTokens)} out
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={useIncomingTokens}
                  onChange={() => setUseIncomingTokens(true)}
                />
                <span className="font-mono">
                  {formatNumber(incoming.avgInputTokens)} in /{' '}
                  {formatNumber(incoming.avgOutputTokens)} out
                </span>
              </label>
            </div>
          </div>

          {/* Optimization Settings */}
          <div className="rounded-[10px] border border-gray-200 p-3">
            <p className="font-semibold text-gray-800">Optimization Settings</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={!useIncomingOpt}
                  onChange={() => setUseIncomingOpt(false)}
                />
                <span>
                  {existing.repeatedPrefixPct}% cached / {existing.batchEligiblePct}% batch
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 hover:bg-gray-50">
                <input
                  type="radio"
                  checked={useIncomingOpt}
                  onChange={() => setUseIncomingOpt(true)}
                />
                <span>
                  {incoming.repeatedPrefixPct}% cached / {incoming.batchEligiblePct}% batch
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[10px] border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-[10px] bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Merge &amp; Save
          </button>
        </div>
      </div>
    </div>
  );
}
