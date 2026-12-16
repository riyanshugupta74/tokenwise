import { useState } from 'react';
import {
  Sparkles,
  Loader2,
  Plus,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  AI_EXTRACTION_EXAMPLE_PROMPT,
  DEFAULT_WORKLOAD_LINE,
  MOCK_MODELS,
} from '../data/mockModels';
import type { WorkloadLine } from '../types';
import type { ParsedWorkloadsResponse } from '../utils/aiWorkloadSchema';
import { WorkloadCard } from './WorkloadCard';

interface AIWorkloadInputProps {
  onAddExtracted: (workloads: WorkloadLine[]) => void;
}

export function AIWorkloadInput({ onAddExtracted }: AIWorkloadInputProps) {
  const [prompt, setPrompt] = useState(
    'We process around 50,000 customer support requests monthly. Each request uses approximately 2,000 input tokens and 500 output tokens. We use GPT models and have repeated system prompts.'
  );
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState('');
  const [clarifications, setClarifications] = useState<string[]>([]);
  const [previewWorkloads, setPreviewWorkloads] = useState<WorkloadLine[] | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || prompt.trim().length < 15) {
      setError('Please describe your AI usage in at least a short sentence.');
      return;
    }
    if (prompt.length > 10000) {
      setError('Description exceeds the 10,000-character limit.');
      return;
    }

    setError('');
    setClarifications([]);
    setIsExtracting(true);

    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
      const response = await fetch(`${apiBase}/api/ai/parse-workloads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: prompt }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Failed to parse workloads. Please retry or enter manually.');
        setIsExtracting(false);
        return;
      }

      const parsed = data as ParsedWorkloadsResponse;
      const mapped: WorkloadLine[] = parsed.workloads.map((w, idx) => {
        const defaultModelForProvider =
          MOCK_MODELS.find((m) => m.provider === w.provider)?.id ?? 'gpt-4o';
        return {
          id: `ai-${Date.now()}-${idx}`,
          label: w.label,
          provider: w.provider,
          modelId: w.modelId || defaultModelForProvider,
          requestsPerMonth: w.requestsPerMonth ?? 0,
          avgInputTokens: w.avgInputTokens ?? 0,
          avgOutputTokens: w.avgOutputTokens ?? 0,
          taskType: w.taskType,
          qualityRequirement: w.qualityRequirement,
          repeatedPrefixPct: w.repeatedPrefixPct ?? 0,
          batchEligiblePct: w.batchEligiblePct ?? 0,
          inferredFields: w.inferredFields as (keyof WorkloadLine)[],
        };
      });

      setPreviewWorkloads(mapped);
      setClarifications(parsed.clarificationQuestions ?? []);
    } catch {
      setError(
        'Could not reach /api/ai/parse-workloads. You can retry or add workloads manually below.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handlePreviewChange = (index: number, updated: WorkloadLine) => {
    if (!previewWorkloads) return;
    const next = [...previewWorkloads];
    next[index] = updated;
    setPreviewWorkloads(next);
  };

  const handlePreviewRemove = (index: number) => {
    if (!previewWorkloads) return;
    const next = previewWorkloads.filter((_, i) => i !== index);
    setPreviewWorkloads(next.length > 0 ? next : null);
  };

  const handleAddToList = () => {
    if (!previewWorkloads || previewWorkloads.length === 0) return;
    onAddExtracted(previewWorkloads);
    setPreviewWorkloads(null);
    setClarifications([]);
  };

  const handleManualFallback = () => {
    onAddExtracted([{ ...DEFAULT_WORKLOAD_LINE, id: `manual-${Date.now()}` }]);
    setError('');
  };

  return (
    <section className="rounded-[14px] border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <h2 className="text-base font-semibold text-[#111827]">
            Describe Your AI Usage
          </h2>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
          AI-assisted intake (Gemini)
        </span>
      </div>

      <p className="mt-1.5 text-sm text-gray-600">
        Describe your AI features, request volumes, and models in plain English. We&apos;ll
        extract structured workloads for you to review.
      </p>

      <div className="mt-4">
        <label htmlFor="ai-usage-description" className="sr-only">
          Describe your AI usage
        </label>
        <textarea
          id="ai-usage-description"
          rows={4}
          maxLength={10000}
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            if (error) setError('');
          }}
          placeholder={AI_EXTRACTION_EXAMPLE_PROMPT}
          className="w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] p-3.5 text-sm leading-relaxed text-[#111827] placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
        />
        <div className="mt-1 flex justify-between text-[11px] text-gray-400">
          <span>{prompt.length.toLocaleString()} / 10,000 characters</span>
        </div>

        {error && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <span>{error}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-1 font-semibold underline hover:text-red-900"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
              <button
                type="button"
                onClick={handleManualFallback}
                className="font-semibold underline hover:text-red-900"
              >
                Add manually instead
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
          <AlertCircle className="h-3.5 w-3.5 text-gray-400" />
          AI-generated values are estimates. Review them before continuing.
        </p>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isExtracting}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#111827] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-gray-800 disabled:opacity-60"
        >
          {isExtracting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating Workloads...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-blue-400" />
              Generate Workloads with AI
            </>
          )}
        </button>
      </div>

      {clarifications.length > 0 && (
        <div className="mt-4 rounded-[10px] border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
          <p className="font-semibold">Missing details to confirm:</p>
          <ul className="mt-1 list-disc pl-4 space-y-0.5">
            {clarifications.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {previewWorkloads && previewWorkloads.length > 0 && (
        <div className="mt-6 space-y-4 border-t border-gray-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Extracted Workload Preview ({previewWorkloads.length})
              </h3>
              <p className="text-xs text-gray-500">
                Edit any AI-inferred fields below before adding them to your workload list.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddToList}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to Workload List
            </button>
          </div>

          <div className="space-y-4">
            {previewWorkloads.map((wl, idx) => (
              <WorkloadCard
                key={wl.id}
                workload={wl}
                index={idx}
                canRemove={true}
                onChange={(updated) => handlePreviewChange(idx, updated)}
                onRemove={() => handlePreviewRemove(idx)}
              />
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPreviewWorkloads(null)}
              className="text-xs font-medium text-gray-500 hover:text-gray-800"
            >
              Discard preview
            </button>
            <button
              type="button"
              onClick={handleAddToList}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Add to Workload List
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
