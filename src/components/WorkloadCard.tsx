import { useState } from 'react';
import { Trash2, Info, Sparkles, ChevronDown, SlidersHorizontal } from 'lucide-react';
import {
  MOCK_MODELS,
  PROVIDERS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../data/mockModels';
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '../types';
import { calculateCurrentMonthlyCost, getModelPricingById } from '../utils/costEngine';
import { formatCurrency } from '../utils/calculator';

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
    <span
      title={text}
      aria-label={text}
      className="ml-1 inline-flex cursor-help text-gray-400 hover:text-gray-600"
    >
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
  const [showAdvanced, setShowAdvanced] = useState(false);

  const providerModels = MOCK_MODELS.filter((m) => m.provider === workload.provider);
  const isInferred = (field: keyof WorkloadLine) =>
    Boolean(workload.inferredFields?.includes(field));
  const isAiGenerated =
    workload.id.startsWith('ai-') || Boolean(workload.inferredFields?.length);

  const selectedModel = getModelPricingById(workload.modelId);
  const estimatedCost = selectedModel
    ? calculateCurrentMonthlyCost(
        selectedModel,
        workload.requestsPerMonth,
        workload.avgInputTokens,
        workload.avgOutputTokens
      )
    : null;

  const handleProviderChange = (newProvider: ProviderId) => {
    const firstModel = MOCK_MODELS.find((m) => m.provider === newProvider);
    onChange({
      ...workload,
      provider: newProvider,
      modelId: firstModel ? firstModel.id : workload.modelId,
    });
  };

  return (
    <div
      className={`rounded-[14px] border bg-white p-5 shadow-xs transition-colors sm:p-6 ${
        isAiGenerated ? 'border-blue-200/90' : 'border-gray-200'
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
        <div className="min-w-[220px] flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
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
            {isAiGenerated && (
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                <Sparkles className="h-3 w-3" />
                AI Generated
              </span>
            )}
          </div>
          <p className="mt-1 pl-8 text-xs text-gray-500">
            Configure the AI model, monthly volume, and answer quality for this task.
          </p>
          {errors.label && (
            <p className="mt-1 pl-8 text-xs text-red-600">{errors.label}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Monthly Estimated Cost Preview */}
          <div className="rounded-lg border border-gray-100 bg-[#FAFAFA] px-3 py-1.5 text-right">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Est. Monthly Cost
            </p>
            <p className="font-mono text-xs font-semibold text-[#111827]">
              {estimatedCost !== null ? `${formatCurrency(estimatedCost)}/mo` : 'Unavailable'}
            </p>
          </div>

          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Primary Fields */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Provider */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
            AI Provider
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
          <p className="mt-1 text-[11px] text-gray-500">
            The company or platform providing your AI model.
          </p>
        </div>

        {/* Model */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
            AI Model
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
                  ? `($${m.inputPricePer1M}/$${m.outputPricePer1M} per 1M)`
                  : '(Pricing unavailable)'}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-gray-500">
            The specific model version handling this task.
          </p>
        </div>

        {/* Task Type */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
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
          <p className="mt-1 text-[11px] text-gray-500">
            What this AI feature primarily does.
          </p>
        </div>

        {/* Monthly AI Requests */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
            Monthly AI Requests
            <FieldTooltip text="Total number of times users or automated jobs call this AI feature per month." />
            <InferredBadge show={isInferred('requestsPerMonth')} />
          </label>
          <input
            type="number"
            min={1}
            placeholder="e.g. 50000"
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
          <p className="mt-1 text-[11px] text-gray-500">
            How many times this AI task runs each month.
          </p>
          {errors.requestsPerMonth && (
            <p className="mt-1 text-xs text-red-600">{errors.requestsPerMonth}</p>
          )}
        </div>

        {/* Average Information Sent to AI */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
            Average Information Sent to AI
            <FieldTooltip text="Measured in tokens. Roughly 1,000 tokens equals about 750 words." />
            <InferredBadge show={isInferred('avgInputTokens')} />
          </label>
          <input
            type="number"
            min={1}
            placeholder="e.g. 1800"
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
          <p className="mt-1 text-[11px] text-gray-500">
            Prompt + context size in tokens (1,000 tokens ≈ 750 words).
          </p>
          {errors.avgInputTokens && (
            <p className="mt-1 text-xs text-red-600">{errors.avgInputTokens}</p>
          )}
        </div>

        {/* Average AI Response Size */}
        <div>
          <label className="flex items-center text-xs font-medium text-gray-800">
            Average AI Response Size
            <FieldTooltip text="Typical length of the AI's reply in tokens (1,000 tokens ≈ 750 words)." />
            <InferredBadge show={isInferred('avgOutputTokens')} />
          </label>
          <input
            type="number"
            min={1}
            placeholder="e.g. 450"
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
          <p className="mt-1 text-[11px] text-gray-500">
            Typical length of the AI&apos;s reply in tokens.
          </p>
          {errors.avgOutputTokens && (
            <p className="mt-1 text-xs text-red-600">{errors.avgOutputTokens}</p>
          )}
        </div>

        {/* Required Answer Quality */}
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="flex items-center text-xs font-medium text-gray-800">
            Required Answer Quality
            <FieldTooltip text="Basic allows maximum savings; High keeps frontier-level reasoning models." />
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
            className="mt-1.5 w-full max-w-md rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-gray-500">
            Higher quality uses more capable, pricier models; Basic allows maximum cost savings.
          </p>

          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-700">
            <input
              type="checkbox"
              checked={Boolean(workload.requiresMultimodal)}
              onChange={(e) =>
                onChange({ ...workload, requiresMultimodal: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300 accent-[#111827]"
            />
            Requires Image / Video / Audio input (excludes text-only models)
          </label>
          {workload.requiresMultimodal && (
            <p className="mt-1 pl-6 text-[11px] text-blue-700">
              Tip: Images, audio, and video use more input tokens than plain text—include
              that token overhead in &quot;Average Information Sent to AI&quot; above.
            </p>
          )}
        </div>
      </div>

      {/* Collapsible Advanced Optimization Settings */}
      <div className="mt-5 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
            Advanced Optimization Settings
            <span className="font-normal text-gray-400">
              (Repeated Instructions: {workload.repeatedPrefixPct}% · Batch Eligible:{' '}
              {workload.batchEligiblePct}%)
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-gray-500 transition-transform ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="mt-4 grid grid-cols-1 gap-5 rounded-[10px] border border-gray-100 bg-[#FAFAFA] p-4 sm:grid-cols-2">
            {/* Repeated Instructions (%) */}
            <div>
              <label className="flex items-center justify-between text-xs font-medium text-gray-800">
                <span className="flex items-center">
                  Repeated Instructions (%)
                  <FieldTooltip text="Portion of your prompt (like system instructions or examples) that stays identical across requests." />
                  <InferredBadge show={isInferred('repeatedPrefixPct')} />
                </span>
                <span className="font-mono text-gray-600">{workload.repeatedPrefixPct}%</span>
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
                className="mt-2.5 w-full accent-[#111827]"
              />
              <p className="mt-1 text-[11px] text-gray-500">
                Identical instructions sent every time can be cached for lower input rates.
              </p>
            </div>

            {/* Requests That Can Wait for Batch Processing */}
            <div>
              <label className="flex items-center justify-between text-xs font-medium text-gray-800">
                <span className="flex items-center">
                  Requests That Can Wait for Batch Processing
                  <FieldTooltip text="Tasks that don't need an instant reply (e.g., nightly reports) can use batch APIs for ~50% off." />
                  <InferredBadge show={isInferred('batchEligiblePct')} />
                </span>
                <span className="font-mono text-gray-600">{workload.batchEligiblePct}%</span>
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
                className="mt-2.5 w-full accent-[#111827]"
              />
              <p className="mt-1 text-[11px] text-gray-500">
                Non-urgent requests processed asynchronously qualify for batch discounts.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
