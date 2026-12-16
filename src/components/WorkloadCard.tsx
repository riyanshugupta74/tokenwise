import { Trash2, Info, Sparkles } from 'lucide-react';
import {
  MOCK_MODELS,
  PROVIDERS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../data/mockModels';
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '../types';

interface WorkloadCardProps {
  workload: WorkloadLine;
  index: number;
  canRemove: boolean;
  errors?: Partial<Record<keyof WorkloadLine, string>>;
  onChange: (updated: WorkloadLine) => void;
  onRemove: () => void;
}

function InferredBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
      <Sparkles className="h-2.5 w-2.5" />
      AI-inferred
    </span>
  );
}

function FieldTooltip({ text }: { text: string }) {
  return (
    <span title={text} className="ml-1 inline-flex cursor-help text-gray-400 hover:text-gray-600">
      <Info className="h-3.5 w-3.5" />
    </span>
  );
}

export function WorkloadCard({
  workload,
  index,
  canRemove,
  errors = {},
  onChange,
  onRemove,
}: WorkloadCardProps) {
  const providerModels = MOCK_MODELS.filter((m) => m.provider === workload.provider);
  const isInferred = (field: keyof WorkloadLine) =>
    Boolean(workload.inferredFields?.includes(field));

  const handleProviderChange = (newProvider: ProviderId) => {
    const firstModel = MOCK_MODELS.find((m) => m.provider === newProvider);
    onChange({
      ...workload,
      provider: newProvider,
      modelId: firstModel ? firstModel.id : workload.modelId,
    });
  };

  return (
    <div className="rounded-[14px] border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gray-100 font-mono text-xs font-semibold text-gray-700">
              {index + 1}
            </span>
            <input
              type="text"
              value={workload.label}
              onChange={(e) => onChange({ ...workload, label: e.target.value })}
              placeholder="e.g. Customer Support Chatbot"
              aria-label="Workload name"
              className={`w-full max-w-sm rounded-md border bg-[#FAFAFA] px-2.5 py-1 text-sm font-semibold text-[#111827] focus:bg-white focus:outline-none ${
                errors.label ? 'border-red-400' : 'border-gray-200 focus:border-gray-400'
              }`}
            />
          </div>
          {errors.label && (
            <p className="mt-1 pl-8 text-xs text-red-600">{errors.label}</p>
          )}
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Provider */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Provider
            <InferredBadge show={isInferred('provider')} />
          </label>
          <select
            value={workload.provider}
            onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
            className="mt-1.5 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          >
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Current Model
            <InferredBadge show={isInferred('modelId')} />
          </label>
          <select
            value={workload.modelId}
            onChange={(e) => onChange({ ...workload, modelId: e.target.value })}
            className="mt-1.5 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          >
            {providerModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}{' '}
                {m.pricingAvailable && m.inputPricePer1M !== null && m.outputPricePer1M !== null
                  ? `($${m.inputPricePer1M}/${m.outputPricePer1M} per 1M)`
                  : '(Pricing unavailable)'}
              </option>
            ))}
          </select>
        </div>

        {/* Task Type */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Task Type
            <InferredBadge show={isInferred('taskType')} />
          </label>
          <select
            value={workload.taskType}
            onChange={(e) =>
              onChange({ ...workload, taskType: e.target.value as TaskType })
            }
            className="mt-1.5 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Requests per month */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Requests / Month
            <InferredBadge show={isInferred('requestsPerMonth')} />
          </label>
          <input
            type="number"
            min={1}
            value={workload.requestsPerMonth || ''}
            onChange={(e) =>
              onChange({
                ...workload,
                requestsPerMonth: Math.max(0, Number(e.target.value)),
              })
            }
            className={`mt-1.5 w-full rounded-[10px] border bg-[#FAFAFA] px-3 py-2 font-mono text-sm text-[#111827] focus:bg-white focus:outline-none ${
              errors.requestsPerMonth ? 'border-red-400' : 'border-gray-200 focus:border-gray-400'
            }`}
          />
          {errors.requestsPerMonth && (
            <p className="mt-1 text-xs text-red-600">{errors.requestsPerMonth}</p>
          )}
        </div>

        {/* Avg Input Tokens */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Avg Input Tokens
            <FieldTooltip text="Average prompt + context tokens sent per request." />
            <InferredBadge show={isInferred('avgInputTokens')} />
          </label>
          <input
            type="number"
            min={1}
            value={workload.avgInputTokens || ''}
            onChange={(e) =>
              onChange({
                ...workload,
                avgInputTokens: Math.max(0, Number(e.target.value)),
              })
            }
            className={`mt-1.5 w-full rounded-[10px] border bg-[#FAFAFA] px-3 py-2 font-mono text-sm text-[#111827] focus:bg-white focus:outline-none ${
              errors.avgInputTokens ? 'border-red-400' : 'border-gray-200 focus:border-gray-400'
            }`}
          />
          {errors.avgInputTokens && (
            <p className="mt-1 text-xs text-red-600">{errors.avgInputTokens}</p>
          )}
        </div>

        {/* Avg Output Tokens */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Avg Output Tokens
            <FieldTooltip text="Average completion tokens generated per request." />
            <InferredBadge show={isInferred('avgOutputTokens')} />
          </label>
          <input
            type="number"
            min={1}
            value={workload.avgOutputTokens || ''}
            onChange={(e) =>
              onChange({
                ...workload,
                avgOutputTokens: Math.max(0, Number(e.target.value)),
              })
            }
            className={`mt-1.5 w-full rounded-[10px] border bg-[#FAFAFA] px-3 py-2 font-mono text-sm text-[#111827] focus:bg-white focus:outline-none ${
              errors.avgOutputTokens ? 'border-red-400' : 'border-gray-200 focus:border-gray-400'
            }`}
          />
          {errors.avgOutputTokens && (
            <p className="mt-1 text-xs text-red-600">{errors.avgOutputTokens}</p>
          )}
        </div>

        {/* Quality Requirement */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-700">
            Quality Requirement
            <InferredBadge show={isInferred('qualityRequirement')} />
          </label>
          <select
            value={workload.qualityRequirement}
            onChange={(e) =>
              onChange({
                ...workload,
                qualityRequirement: e.target.value as QualityRequirement,
              })
            }
            className="mt-1.5 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>

        {/* Repeated Input Prefix % */}
        <div>
          <label className="flex items-center justify-between text-xs font-medium text-gray-700">
            <span className="flex items-center">
              Repeated Prefix %
              <FieldTooltip text="Portion of input tokens that stay identical across requests (e.g. system prompt, few-shot examples)." />
              <InferredBadge show={isInferred('repeatedPrefixPct')} />
            </span>
            <span className="font-mono text-gray-500">{workload.repeatedPrefixPct}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={workload.repeatedPrefixPct}
            onChange={(e) =>
              onChange({ ...workload, repeatedPrefixPct: Number(e.target.value) })
            }
            className="mt-3 w-full accent-[#111827]"
          />
        </div>

        {/* Batch Eligible % */}
        <div>
          <label className="flex items-center justify-between text-xs font-medium text-gray-700">
            <span className="flex items-center">
              Batch-Eligible %
              <FieldTooltip text="Portion of requests that can tolerate asynchronous processing (e.g. nightly jobs) for ~50% lower rates." />
              <InferredBadge show={isInferred('batchEligiblePct')} />
            </span>
            <span className="font-mono text-gray-500">{workload.batchEligiblePct}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={workload.batchEligiblePct}
            onChange={(e) =>
              onChange({ ...workload, batchEligiblePct: Number(e.target.value) })
            }
            className="mt-3 w-full accent-[#111827]"
          />
        </div>
      </div>
    </div>
  );
}
