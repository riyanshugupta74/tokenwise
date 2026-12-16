import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Share2,
  Check,
  ArrowRight,
  Shield,
  Sparkles,
  FileX,
  Home,
} from 'lucide-react';
import { ReportSummary } from '../components/ReportSummary';
import { SAMPLE_WORKLOADS } from '../data/mockModels';
import type { AnalysisResult, PublicReportData } from '../types';
import { runCostAnalysis } from '../utils/costEngine';
import { getPublicReport } from '../services/database';

const RESULT_STORAGE_KEY = 'tokenwise_latest_result_v1';

function loadPublicReport(id: string | undefined): PublicReportData | null {
  if (!id) return null;

  if (id === 'demo-report') {
    const analysis = runCostAnalysis(SAMPLE_WORKLOADS);
    return {
      id: 'demo-report',
      analyzedAt: analysis.analyzedAt,
      isPublicReport: true,
      analysis: { ...analysis, id: 'demo-report' },
    };
  }

  try {
    const saved = localStorage.getItem(RESULT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as AnalysisResult;
      if (parsed.id === id) {
        return {
          id: parsed.id,
          analyzedAt: parsed.analyzedAt,
          isPublicReport: true,
          analysis: parsed,
        };
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const [copied, setCopied] = useState(false);
  const [report, setReport] = useState<PublicReportData | null>(() =>
    loadPublicReport(id)
  );

  useEffect(() => {
    if (!id || id === 'demo-report') return;
    let active = true;
    getPublicReport(id).then((res) => {
      if (active && res.data) {
        setReport(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyOrShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'TokenWise — AI Cost Optimization Report',
          text: 'Check out this illustrative LLM cost optimization report on TokenWise.',
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    'Illustrative AI Cost Optimization Report from TokenWise'
  )}&url=${encodeURIComponent(shareUrl)}`;

  if (!report) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#FAFAFA] px-4 py-16">
        <div className="w-full max-w-md rounded-[14px] border border-gray-200 bg-white p-8 text-center shadow-2xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
            <FileX className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-[#111827]">
            Report Not Found
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            We couldn&apos;t find a public report with ID{' '}
            <span className="font-mono text-xs font-medium text-[#111827]">
              {id || 'unknown'}
            </span>
            . It may have expired or the link may be incorrect.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#111827] px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              <Home className="h-4 w-4" />
              Return to Homepage
            </Link>
            <Link
              to="/report/demo-report"
              className="inline-flex items-center justify-center rounded-[10px] border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              View Demo Report
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Public Report Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-[#111827] text-white">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                </span>
                TokenWise
              </div>
              <span className="text-gray-300">·</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                <Shield className="h-3 w-3 text-emerald-600" />
                Public report
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              AI Cost Optimization Report
            </h1>
            <p className="mt-1 font-mono text-xs text-gray-500">
              Report ID: {report.id} · Created: {report.analyzedAt}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Estimates are based on the workload and pricing assumptions available when
              this report was generated.
            </p>
          </div>

          {/* Share Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyOrShare}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Report link copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Copy Report Link
                </>
              )}
            </button>

            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
            >
              Share on LinkedIn
            </a>

            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 shadow-2xs hover:bg-gray-50"
            >
              Share on X
            </a>

            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#111827] px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-gray-800"
            >
              Run your own analysis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <ReportSummary result={report.analysis} />
      </div>
    </main>
  );
}
