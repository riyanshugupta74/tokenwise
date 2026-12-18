import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  DollarSign,
  Award,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import {
  generateAdvisorRecommendation,
  type AdvisorMode,
  type AdvisorRecommendationResponse,
} from '../services/advisor/recommendationService';

export function AdvisorPage() {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<AdvisorMode>('cost');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendation, setRecommendation] =
    useState<AdvisorRecommendationResponse | null>(null);

  const handleAnalyze = async (nextMode: AdvisorMode = mode) => {
    if (!prompt.trim()) return;
    setIsAnalyzing(true);
    try {
      const apiBase = (import.meta.env.VITE_API_URL as string | undefined) || '';
      const res = await fetch(`${apiBase}/api/ai/advise-models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: prompt, mode: nextMode }),
      });
      if (res.ok) {
        const data = (await res.json()) as AdvisorRecommendationResponse;
        setRecommendation(data);
        setIsAnalyzing(false);
        return;
      }
    } catch {
      // Fallback to local deterministic engine
    }
    setRecommendation(generateAdvisorRecommendation(prompt, nextMode));
    setIsAnalyzing(false);
  };

  const best_overall_model = recommendation?.best_overall_model ?? null;
  const top_alternative_models = recommendation?.top_alternative_models ?? [];
  const critical_requirements = recommendation?.critical_requirements ?? [];
  const limitations = recommendation?.limitations ?? [];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <div>
              <Link
                to="/"
                className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-[#111827]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
              <Sparkles className="h-3 w-3" />
              AI Model Advisor
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
              Find the Best AI Model for Your Use Case
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Quality-First mode ranks strictly by capability and task suitability (ignoring
              price). Cost-Performance mode balances quality against token cost.
            </p>
          </div>
        </div>

        {/* Input + Mode */}
        <section className="rounded-[14px] border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <label htmlFor="advisor-prompt" className="text-sm font-semibold text-[#111827]">
              Describe your requirements
            </label>

            <div className="inline-flex rounded-[10px] border border-gray-200 bg-[#FAFAFA] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('quality');
                  handleAnalyze('quality');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${mode === 'quality'
                  ? 'bg-[#111827] text-white'
                  : 'text-gray-600 hover:text-[#111827]'
                  }`}
              >
                <Award className="h-3.5 w-3.5" />
                Quality-First
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('cost');
                  handleAnalyze('cost');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${mode === 'cost'
                  ? 'bg-[#111827] text-white'
                  : 'text-gray-600 hover:text-[#111827]'
                  }`}
              >
                <DollarSign className="h-3.5 w-3.5" />
                Cost-Performance
              </button>
            </div>
          </div>

          <textarea
            id="advisor-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your AI use case, modalities, context length, and accuracy needs..."
            className="mt-3 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] p-3.5 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
          />

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing || !prompt.trim()}
              className="inline-flex items-center gap-2 rounded-[10px] bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Analyze &amp; Recommend
                </>
              )}
            </button>
          </div>

          {critical_requirements.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4 text-xs">
              {critical_requirements.map((req) => (
                <span
                  key={req}
                  className="rounded-md bg-gray-100 px-2.5 py-1 font-medium text-gray-700"
                >
                  {req}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Best Overall Recommendation */}
        {!recommendation ? (
          <div className="rounded-[14px] border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
            Enter your AI requirements above and click{' '}
            <span className="font-semibold text-[#111827]">Analyze &amp; Recommend</span>{' '}
            to get model recommendations based on verified pricing and capabilities.
          </div>
        ) : best_overall_model ? (
          <section className="rounded-[14px] border border-emerald-200 bg-emerald-50/40 p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Best Overall Recommendation ({mode === 'quality' ? 'Quality-First' : 'Cost-Performance'})
              </span>
              <span className="text-xs text-gray-500">
                Verified {best_overall_model.model.lastVerifiedDate}
              </span>
            </div>

            <h2 className="mt-3 text-xl font-semibold text-[#111827]">
              {best_overall_model.model.providerName} · {best_overall_model.model.name}
            </h2>
            <p className="mt-1.5 text-sm text-gray-700">
              {best_overall_model.whyRecommended}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-600">
              <span className="rounded border border-gray-200 bg-white px-2.5 py-1 font-mono">
                ${best_overall_model.model.inputPricePer1M?.toFixed(2)} in / $
                {best_overall_model.model.outputPricePer1M?.toFixed(2)} out per 1M
              </span>
              {best_overall_model.model.contextWindow && (
                <span className="rounded border border-gray-200 bg-white px-2.5 py-1">
                  Context: {best_overall_model.model.contextWindow}
                </span>
              )}
              {best_overall_model.model.multimodalSupport && (
                <span className="rounded border border-gray-200 bg-white px-2.5 py-1">
                  Modalities: {best_overall_model.model.multimodalSupport}
                </span>
              )}
              <a
                href={best_overall_model.model.pricingSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
              >
                Official Documentation
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </section>
        ) : (
          <div className="rounded-[14px] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            No models in the catalog satisfy all critical requirements simultaneously.
          </div>
        )}

        {/* Top 3 Alternatives */}
        {top_alternative_models.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#111827]">
              Top Alternative Models ({top_alternative_models.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {top_alternative_models.map((alt) => (
                <div
                  key={alt.model.id}
                  className="flex flex-col justify-between rounded-[14px] border border-gray-200 bg-white p-5 shadow-2xs"
                >
                  <div>
                    <span className="text-xs font-medium text-gray-500">
                      {alt.model.providerName} · {alt.model.qualityTier}
                    </span>
                    <h3 className="mt-1 text-base font-semibold text-[#111827]">
                      {alt.model.name}
                    </h3>
                    <p className="mt-2 text-xs text-gray-600">{alt.whyRecommended}</p>
                    {alt.weakerThanTop && (
                      <p className="mt-2 text-xs text-amber-800">
                        Trade-off: {alt.weakerThanTop}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
                    <span className="font-mono text-gray-700">
                      ${alt.model.inputPricePer1M?.toFixed(2)}/${alt.model.outputPricePer1M?.toFixed(2)}
                    </span>
                    <a
                      href={alt.model.pricingSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
                    >
                      Pricing
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Limitations */}
        <section className="rounded-[12px] border border-gray-200 bg-white p-4 text-xs text-gray-600">
          <div className="flex items-center gap-1.5 font-semibold text-gray-800">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Transparency &amp; Limitations
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            {limitations.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
