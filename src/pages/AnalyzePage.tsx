import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Database,
  Save,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { AIWorkloadInput } from '../components/AIWorkloadInput';
import { MergeWorkloadModal } from '../components/MergeWorkloadModal';
import { WorkloadForm } from '../components/WorkloadForm';
import { DEFAULT_WORKLOAD_LINE, SAMPLE_WORKLOADS } from '../data/mockModels';
import type { WorkloadLine } from '../types';
import { runCostAnalysis } from '../utils/costEngine';
import { findSimilarWorkload, type DuplicateMatch } from '../utils/duplicateDetection';
import { saveReport, saveWorkload } from '../services/database';

const STORAGE_KEY = 'tokenwise_workloads_v1';
const RESULT_STORAGE_KEY = 'tokenwise_latest_result_v1';

export function AnalyzePage() {
  const navigate = useNavigate();

  const [workloads, setWorkloads] = useState<WorkloadLine[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [DEFAULT_WORKLOAD_LINE];
  });

  const [errors, setErrors] = useState<
    Record<string, Partial<Record<keyof WorkloadLine, string>>>
  >({});
  const [formBannerError, setFormBannerError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingDuplicate, setPendingDuplicate] = useState<DuplicateMatch | null>(null);
  const [queuedExtracted, setQueuedExtracted] = useState<WorkloadLine[]>([]);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // ignore storage errors
    }
  }, [workloads]);

  const validateWorkloads = (): boolean => {
    if (workloads.length === 0) {
      setFormBannerError(
        'Please add at least one AI workload (or load sample workloads) before continuing.'
      );
      return false;
    }

    const nextErrors: Record<string, Partial<Record<keyof WorkloadLine, string>>> = {};
    let valid = true;

    for (const wl of workloads) {
      const lineErr: Partial<Record<keyof WorkloadLine, string>> = {};
      if (!wl.label.trim()) {
        lineErr.label = 'Workload name is required.';
        valid = false;
      }
      if (!wl.requestsPerMonth || wl.requestsPerMonth <= 0) {
        lineErr.requestsPerMonth = 'Enter a positive monthly request volume.';
        valid = false;
      }
      if (!wl.avgInputTokens || wl.avgInputTokens <= 0) {
        lineErr.avgInputTokens = 'Enter positive average input tokens.';
        valid = false;
      }
      if (!wl.avgOutputTokens || wl.avgOutputTokens <= 0) {
        lineErr.avgOutputTokens = 'Enter positive average output tokens.';
        valid = false;
      }
      if (wl.repeatedPrefixPct < 0 || wl.repeatedPrefixPct > 100) {
        lineErr.repeatedPrefixPct = 'Must be between 0 and 100.';
        valid = false;
      }
      if (wl.batchEligiblePct < 0 || wl.batchEligiblePct > 100) {
        lineErr.batchEligiblePct = 'Must be between 0 and 100.';
        valid = false;
      }
      if (Object.keys(lineErr).length > 0) {
        nextErrors[wl.id] = lineErr;
      }
    }

    setErrors(nextErrors);
    if (!valid) {
      setFormBannerError('Please fix the highlighted fields before continuing.');
    } else {
      setFormBannerError('');
    }
    return valid;
  };

  const handleLoadSamples = () => {
    setWorkloads(
      SAMPLE_WORKLOADS.map((s, idx) => ({
        ...s,
        id: `sample-${Date.now()}-${idx}`,
      }))
    );
    setErrors({});
    setFormBannerError('');
    setConfirmClear(false);
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setWorkloads([]);
    setErrors({});
    setFormBannerError('');
    setConfirmClear(false);
  };

  const processNextExtracted = (items: WorkloadLine[], currentList: WorkloadLine[]) => {
    const nonDuplicates: WorkloadLine[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const match = findSimilarWorkload(item, [...currentList, ...nonDuplicates]);
      if (match) {
        if (nonDuplicates.length > 0) {
          setWorkloads((prev) => [...prev, ...nonDuplicates]);
        }
        setPendingDuplicate(match);
        setQueuedExtracted(items.slice(i + 1));
        return;
      }
      nonDuplicates.push(item);
    }
    if (nonDuplicates.length > 0) {
      setWorkloads((prev) => [...prev, ...nonDuplicates]);
    }
    setPendingDuplicate(null);
    setQueuedExtracted([]);
    setFormBannerError('');
  };

  const handleAddExtracted = (extracted: WorkloadLine[]) => {
    processNextExtracted(extracted, workloads);
  };

  const handleDuplicateDecision = (action: 'keep' | 'remove') => {
    if (!pendingDuplicate) return;
    let nextList = workloads;
    if (action === 'keep') {
      nextList = [...workloads, pendingDuplicate.candidate];
      setWorkloads(nextList);
    }
    const remaining = queuedExtracted;
    setPendingDuplicate(null);
    setQueuedExtracted([]);
    if (remaining.length > 0) {
      processNextExtracted(remaining, nextList);
    }
  };

  const handleMergeSave = (merged: WorkloadLine) => {
    if (!pendingDuplicate) return;
    const nextList = workloads.map((w) =>
      w.id === pendingDuplicate.existing.id ? merged : w
    );
    setWorkloads(nextList);
    const remaining = queuedExtracted;
    setPendingDuplicate(null);
    setQueuedExtracted([]);
    if (remaining.length > 0) {
      processNextExtracted(remaining, nextList);
    }
  };

  const handleSaveProgress = async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // ignore
    }
    for (const wl of workloads) {
      await saveWorkload(wl);
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleContinue = async () => {
    if (!validateWorkloads()) return;
    const result = runCostAnalysis(workloads);
    try {
      localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
    } catch {
      // ignore
    }
    const dbReport = await saveReport(result);
    if (dbReport.data?.id) {
      try {
        localStorage.setItem(
          RESULT_STORAGE_KEY,
          JSON.stringify({ ...result, id: dbReport.data.id })
        );
      } catch {
        // ignore
      }
    }
    navigate('/results');
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header & Progress */}
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                Analyze Your AI Workloads
              </h1>
              <p className="mt-1.5 text-sm text-gray-600">
                Add your LLM workloads below to estimate current spending and discover
                optimization savings.
              </p>
            </div>
          </div>

          <div className="rounded-[12px] border border-gray-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#111827]">
                Step 1 of 2 – Workload Details
              </span>
              <span className="font-mono text-gray-500">50%</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-1/2 rounded-full bg-emerald-600" />
            </div>
          </div>
        </div>

        {/* AI-Assisted Intake Section */}
        <AIWorkloadInput onAddExtracted={handleAddExtracted} />

        {pendingDuplicate && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Possible duplicate workload detected</p>
              <p className="mt-0.5 text-amber-900">
                Resembles <span className="font-semibold">{pendingDuplicate.existing.label}</span>.{' '}
                {pendingDuplicate.reason}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleDuplicateDecision('keep')}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100"
              >
                Keep Both
              </button>
              <button
                type="button"
                onClick={() => handleDuplicateDecision('remove')}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100"
              >
                Remove New
              </button>
              <button
                type="button"
                onClick={() => setIsMergeModalOpen(true)}
                className="rounded-lg bg-amber-700 px-3 py-1.5 font-medium text-white hover:bg-amber-800"
              >
                Merge
              </button>
            </div>
          </div>
        )}

        {/* Main Workload List Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                Your Workloads ({workloads.length})
              </h2>
              <p className="text-xs text-gray-500">
                Configure each model, token volume, and optimization eligibility.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSamples}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
              >
                <Database className="h-3.5 w-3.5 text-emerald-600" />
                Load Sample Workloads
              </button>

              {workloads.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      confirmClear
                        ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-red-600'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {confirmClear ? 'Confirm Clear All' : 'Clear All'}
                  </button>
                  {confirmClear && (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="text-xs text-gray-500 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {formBannerError && (
            <div
              role="alert"
              aria-live="polite"
              className="flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formBannerError}</span>
            </div>
          )}

          {workloads.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-gray-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#111827]">
                No workloads added yet
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Add a workload manually, generate one with AI above, or load sample
                workloads to get started.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setWorkloads([{ ...DEFAULT_WORKLOAD_LINE, id: `wl-${Date.now()}` }])
                  }
                  className="rounded-[10px] bg-[#111827] px-4 py-2 text-xs font-medium text-white hover:bg-gray-800"
                >
                  Add Workload
                </button>
                <button
                  type="button"
                  onClick={handleLoadSamples}
                  className="rounded-[10px] border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  Load Sample Workloads
                </button>
              </div>
            </div>
          ) : (
            <WorkloadForm
              workloads={workloads}
              errors={errors}
              onChange={(updated) => {
                setWorkloads(updated);
                setErrors({});
                setFormBannerError('');
                setConfirmClear(false);
              }}
            />
          )}
        </section>

        {/* Bottom Actions */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSaveProgress}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Progress Saved
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-gray-500" />
                Save Progress
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
          >
            Continue to Cost Analysis
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isMergeModalOpen && pendingDuplicate && (
        <MergeWorkloadModal
          existing={pendingDuplicate.existing}
          incoming={pendingDuplicate.candidate}
          onCancel={() => setIsMergeModalOpen(false)}
          onMerge={(merged) => {
            setIsMergeModalOpen(false);
            handleMergeSave(merged);
          }}
        />
      )}
    </main>
  );
}
