import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { ReportSummary } from '../components/ReportSummary';
import {
  getCachedPricingStatus,
  refreshPricingCatalog,
  type PricingStatus,
} from '../services/pricingService';
import type { AnalysisResult, LeadCaptureData, WorkloadLine } from '../types';
import { runCostAnalysis } from '../utils/costEngine';

const WORKLOADS_STORAGE_KEY = 'tokenwise_workloads_v1';

function loadAnalysisFromWorkloads(): (AnalysisResult & { hasUnavailablePricing?: boolean }) | null {
  try {
    const saved = localStorage.getItem(WORKLOADS_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as WorkloadLine[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return runCostAnalysis(parsed);
  } catch {
    return null;
  }
}

function buildReportCsv(res: AnalysisResult): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines: string[] = [
    'Section,Metric / Workload,Current Model,Recommended Model,Current Monthly ($),Optimized Monthly ($),Monthly Savings ($),Annual Savings ($)',
    [
      'Summary',
      'Total Portfolio',
      '-',
      '-',
      res.currentMonthlySpend.toFixed(2),
      res.optimizedMonthlySpend.toFixed(2),
      res.potentialMonthlySavings.toFixed(2),
      res.annualSavings.toFixed(2),
    ]
      .map(esc)
      .join(','),
    ...res.workloadResults.map((wl) =>
      [
        'Workload',
        wl.workloadLabel,
        `${wl.currentModel.providerName} ${wl.currentModel.name}`,
        `${wl.recommendedModel.providerName} ${wl.recommendedModel.name}`,
        wl.currentMonthlyCost.toFixed(2),
        wl.optimizedMonthlyCost.toFixed(2),
        wl.monthlySavings.toFixed(2),
        (wl.monthlySavings * 12).toFixed(2),
      ]
        .map(esc)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function ResultsPage() {
  const [result] = useState<AnalysisResult | null>(loadAnalysisFromWorkloads);
  const [pricingStatus, setPricingStatus] = useState<PricingStatus>(getCachedPricingStatus);
  const [refreshingPricing, setRefreshingPricing] = useState(false);

  const handleRefreshPricing = async () => {
    setRefreshingPricing(true);
    const updated = await refreshPricingCatalog();
    setPricingStatus(updated);
    setRefreshingPricing(false);
  };

  const [leadForm, setLeadForm] = useState<LeadCaptureData>({
    email: '',
    phone: '',
    companyName: '',
    jobRole: '',
    monthlySpendRange: '',
  });
  const [leadError, setLeadError] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSuccessMessage, setLeadSuccessMessage] = useState('');

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (leadSubmitting || leadSubmitted) return;
    if (!leadForm.email.trim() || !leadForm.email.includes('@')) {
      setLeadError('Please enter a valid work email address.');
      return;
    }
    setLeadError('');
    setLeadSubmitting(true);

    try {
      const apiBase = (import.meta.env.VITE_API_URL as string | undefined) || '';
      const response = await fetch(`${apiBase}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...leadForm,
          reportId: result?.id,
          origin: window.location.origin,
          reportCsv: result ? buildReportCsv(result) : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLeadError(data?.error || 'Failed to submit your request. Please try again.');
        return;
      }
      setLeadSuccessMessage(
        data?.message ||
          `Thanks! Your optimization plan request for ${leadForm.email} has been received.`
      );
      setLeadSubmitted(true);
    } catch {
      setLeadError(
        'Could not reach /api/leads. Please ensure the backend server is running.'
      );
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Results Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
              Illustrative estimate – mock pricing data
            </span>
            <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              Cost Optimization Report
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Here&apos;s how much you could save by optimizing your AI workloads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-gray-500">
              Pricing verified: {pricingStatus.lastVerifiedDate}
            </span>
            <button
              type="button"
              onClick={handleRefreshPricing}
              disabled={refreshingPricing}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshingPricing ? 'animate-spin' : ''}`} />
              Refresh Pricing
            </button>
            <Link
              to="/analyze"
              className="inline-flex w-fit items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Edit Workloads
            </Link>
          </div>
        </div>

        {/* Empty State */}
        {!result ? (
          <div className="rounded-[14px] border border-dashed border-gray-300 bg-white p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#111827]">
              No workload data found
            </h2>
            <p className="mt-1.5 text-sm text-gray-500">
              Add your AI workloads in the analyzer to generate your illustrative cost
              optimization report.
            </p>
            <Link
              to="/analyze"
              className="mt-6 inline-flex items-center gap-2 rounded-[10px] bg-[#111827] px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Go to Workload Analyzer
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            <ReportSummary result={result} />

            {/* Lead Capture Section */}
            <section className="rounded-[14px] border border-gray-200 bg-white p-6 sm:p-8">
              {leadSubmitted ? (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#111827]">
                    Optimization plan requested
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {leadSuccessMessage}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <Mail className="h-4 w-4" />
                    </div>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#111827]">
                      Want to reduce your AI infrastructure costs?
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      Get a tailored optimization plan with model benchmarks, caching
                      architecture notes, and batch routing recommendations.
                    </p>
                  </div>

                  <form
                    onSubmit={handleLeadSubmit}
                    className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7"
                  >
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-gray-700">
                        Work email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={leadForm.email}
                        onChange={(e) => {
                          setLeadForm({ ...leadForm, email: e.target.value });
                          if (leadError) setLeadError('');
                        }}
                        placeholder="you@company.com"
                        className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                      />
                      {leadError && (
                        <p className="mt-1 text-xs text-red-600">{leadError}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        Phone number <span className="text-gray-400">(optional)</span>
                      </label>
                      <input
                        type="tel"
                        value={leadForm.phone ?? ''}
                        onChange={(e) =>
                          setLeadForm({ ...leadForm, phone: e.target.value })
                        }
                        placeholder="+1 555 010 9999"
                        className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        Company name <span className="text-gray-400">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={leadForm.companyName}
                        onChange={(e) =>
                          setLeadForm({ ...leadForm, companyName: e.target.value })
                        }
                        placeholder="Acme AI"
                        className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        Role <span className="text-gray-400">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={leadForm.jobRole}
                        onChange={(e) =>
                          setLeadForm({ ...leadForm, jobRole: e.target.value })
                        }
                        placeholder="VP Engineering"
                        className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        Monthly AI spend range{' '}
                        <span className="text-gray-400">(optional)</span>
                      </label>
                      <select
                        value={leadForm.monthlySpendRange}
                        onChange={(e) =>
                          setLeadForm({ ...leadForm, monthlySpendRange: e.target.value })
                        }
                        className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                      >
                        <option value="">Select range</option>
                        <option value="<1k">&lt; $1,000 / mo</option>
                        <option value="1k-5k">$1,000 – $5,000 / mo</option>
                        <option value="5k-25k">$5,000 – $25,000 / mo</option>
                        <option value="25k+">$25,000+ / mo</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={leadSubmitting}
                        className="w-full rounded-[10px] bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {leadSubmitting ? 'Saving...' : 'Get My Optimization Plan'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
