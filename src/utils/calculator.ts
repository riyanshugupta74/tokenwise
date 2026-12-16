import { MOCK_MODELS } from '../data/mockModels';
import type {
  AnalysisResult,
  LLMModel,
  ModelRecommendationOption,
  OptimizationBreakdownData,
  WorkloadAnalysisLine,
  WorkloadLine,
} from '../types';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

function getModelById(id: string): LLMModel {
  return MOCK_MODELS.find((m) => m.id === id) ?? MOCK_MODELS[0];
}

function computeRawMonthlyCost(
  model: LLMModel,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const totalInputTokensM = (requestsPerMonth * avgInputTokens) / 1_000_000;
  const totalOutputTokensM = (requestsPerMonth * avgOutputTokens) / 1_000_000;
  return (
    totalInputTokensM * (model.inputPricePer1M ?? 0) +
    totalOutputTokensM * (model.outputPricePer1M ?? 0)
  );
}

export function simulateAIExtraction(prompt: string): WorkloadLine[] {
  const lower = prompt.toLowerCase();
  const lines: WorkloadLine[] = [];

  const hasSupport =
    lower.includes('support') || lower.includes('chatbot') || lower.includes('chat');
  const hasClassification =
    lower.includes('classif') ||
    lower.includes('ticket') ||
    lower.includes('nightly') ||
    lower.includes('extract');
  const hasCode = lower.includes('code') || lower.includes('copilot');
  const hasRag = lower.includes('rag') || lower.includes('search') || lower.includes('q&a');

  if (hasSupport || (!hasClassification && !hasCode && !hasRag)) {
    lines.push({
      id: `wl-${Date.now()}-1`,
      label: hasSupport ? 'Customer Support Chatbot' : 'Primary LLM Workload',
      provider: lower.includes('claude')
        ? 'anthropic'
        : lower.includes('gemini')
          ? 'google'
          : 'openai',
      modelId: lower.includes('claude')
        ? 'claude-3-5-sonnet'
        : lower.includes('gemini')
          ? 'gemini-2-0-pro'
          : 'gpt-4o',
      requestsPerMonth: 40000,
      avgInputTokens: lower.includes('long system prompt') ? 2400 : 1500,
      avgOutputTokens: 450,
      taskType: 'Chat',
      qualityRequirement: 'Good Enough Is Fine',
      repeatedPrefixPct: lower.includes('system prompt') ? 70 : 40,
      batchEligiblePct: 10,
      inferredFields: [
        'provider',
        'modelId',
        'avgInputTokens',
        'avgOutputTokens',
        'qualityRequirement',
        'repeatedPrefixPct',
        'batchEligiblePct',
      ],
    });
  }

  if (hasClassification) {
    lines.push({
      id: `wl-${Date.now()}-2`,
      label: 'Nightly Ticket Classification',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 25000,
      avgInputTokens: 900,
      avgOutputTokens: 120,
      taskType: 'Classification/Extraction',
      qualityRequirement: 'Cheapest That Works',
      repeatedPrefixPct: 50,
      batchEligiblePct: 95,
      inferredFields: [
        'provider',
        'modelId',
        'requestsPerMonth',
        'avgInputTokens',
        'avgOutputTokens',
        'taskType',
        'qualityRequirement',
        'batchEligiblePct',
      ],
    });
  }

  if (hasCode) {
    lines.push({
      id: `wl-${Date.now()}-3`,
      label: 'Code Generation Assistant',
      provider: 'anthropic',
      modelId: 'claude-3-5-sonnet',
      requestsPerMonth: 30000,
      avgInputTokens: 3200,
      avgOutputTokens: 800,
      taskType: 'Code Generation',
      qualityRequirement: 'Must Stay Frontier',
      repeatedPrefixPct: 45,
      batchEligiblePct: 5,
      inferredFields: [
        'provider',
        'modelId',
        'requestsPerMonth',
        'avgInputTokens',
        'avgOutputTokens',
        'qualityRequirement',
      ],
    });
  }

  if (hasRag) {
    lines.push({
      id: `wl-${Date.now()}-4`,
      label: 'RAG Knowledge Q&A',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 50000,
      avgInputTokens: 3500,
      avgOutputTokens: 400,
      taskType: 'RAG/Q&A',
      qualityRequirement: 'Good Enough Is Fine',
      repeatedPrefixPct: 30,
      batchEligiblePct: 15,
      inferredFields: [
        'provider',
        'modelId',
        'requestsPerMonth',
        'avgInputTokens',
        'avgOutputTokens',
        'qualityRequirement',
      ],
    });
  }

  return lines;
}

export function calculateMockAnalysis(workloads: WorkloadLine[]): AnalysisResult {
  let totalCurrentSpend = 0;
  let totalModelDowngradeSavings = 0;
  let totalPromptCachingSavings = 0;
  let totalBatchPricingSavings = 0;
  let totalIntelligentRoutingSavings = 0;
  let totalCommittedCapacitySavings = 0;

  const workloadResults: WorkloadAnalysisLine[] = workloads.map((wl) => {
    const currentModel = getModelById(wl.modelId);
    const currentCost = computeRawMonthlyCost(
      currentModel,
      wl.requestsPerMonth,
      wl.avgInputTokens,
      wl.avgOutputTokens
    );
    totalCurrentSpend += currentCost;

    // Filter candidate models based on quality requirement
    const candidates = MOCK_MODELS.filter((m) => {
      if (wl.qualityRequirement === 'Must Stay Frontier') {
        return m.qualityTier === 'Frontier';
      }
      if (wl.qualityRequirement === 'Good Enough Is Fine') {
        return m.qualityTier === 'Balanced' || m.qualityTier === 'Fast / Economy' || m.qualityTier === 'Frontier';
      }
      return true;
    });

    const scoredOptions: ModelRecommendationOption[] = candidates
      .map((model) => {
        const baseCost = computeRawMonthlyCost(
          model,
          wl.requestsPerMonth,
          wl.avgInputTokens,
          wl.avgOutputTokens
        );
        // Apply illustrative caching & batch discounts on candidate
        const cachingFactor = model.supportsCaching ? (wl.repeatedPrefixPct / 100) * 0.45 : 0;
        const batchFactor = model.supportsBatch ? (wl.batchEligiblePct / 100) * 0.4 : 0;
        const effectiveCost = baseCost * (1 - Math.min(0.65, cachingFactor + batchFactor));
        const savings = Math.max(0, currentCost - effectiveCost);
        const savingsPct = currentCost > 0 ? (savings / currentCost) * 100 : 0;

        let reason = `Strong ${wl.taskType.toLowerCase()} performance at lower token cost.`;
        if (model.id === currentModel.id) {
          reason = 'Current baseline model; optimize via caching and batching.';
        } else if (model.qualityTier === 'Fast / Economy') {
          reason = `Ideal for ${wl.taskType.toLowerCase()} with ${Math.round(savingsPct)}% lower token rates.`;
        } else if (model.qualityTier === 'Balanced') {
          reason = `Balances reasoning quality and cost for ${wl.taskType.toLowerCase()}.`;
        } else {
          reason = `Frontier-grade alternative with lower per-token pricing.`;
        }

        return {
          model,
          estimatedMonthlyCost: effectiveCost,
          estimatedSavings: savings,
          savingsPct,
          reason,
          isTopPick: false,
        };
      })
      .sort((a, b) => a.estimatedMonthlyCost - b.estimatedMonthlyCost)
      .slice(0, 3);

    if (scoredOptions.length > 0) {
      scoredOptions[0].isTopPick = true;
    }

    const bestOption = scoredOptions[0];
    const recommendedModel = bestOption ? bestOption.model : currentModel;

    // Attribute savings across the 5 optimization levers
    const rawCandidateCost = computeRawMonthlyCost(
      recommendedModel,
      wl.requestsPerMonth,
      wl.avgInputTokens,
      wl.avgOutputTokens
    );
    const downgradeSaving = Math.max(0, currentCost - rawCandidateCost);
    const cachingSaving = recommendedModel.supportsCaching
      ? rawCandidateCost * (wl.repeatedPrefixPct / 100) * 0.38
      : 0;
    const batchSaving = recommendedModel.supportsBatch
      ? rawCandidateCost * (wl.batchEligiblePct / 100) * 0.35
      : 0;
    const routingSaving =
      wl.qualityRequirement !== 'Must Stay Frontier' ? rawCandidateCost * 0.08 : rawCandidateCost * 0.03;
    const committedSaving = rawCandidateCost * 0.07;

    const lineSavings = Math.min(
      currentCost * 0.85,
      downgradeSaving + cachingSaving + batchSaving + routingSaving + committedSaving
    );
    const optimizedCost = Math.max(0, currentCost - lineSavings);

    totalModelDowngradeSavings += downgradeSaving;
    totalPromptCachingSavings += cachingSaving;
    totalBatchPricingSavings += batchSaving;
    totalIntelligentRoutingSavings += routingSaving;
    totalCommittedCapacitySavings += committedSaving;

    let shortExplanation = `Switch from ${currentModel.name} to ${recommendedModel.name} to cut ${wl.taskType.toLowerCase()} costs`;
    if (recommendedModel.id === currentModel.id) {
      shortExplanation = `Keep ${currentModel.name} and apply prompt caching (${wl.repeatedPrefixPct}% prefix) & batching`;
    } else if (wl.batchEligiblePct >= 50) {
      shortExplanation += ` and route ${wl.batchEligiblePct}% of requests to batch pricing.`;
    } else if (wl.repeatedPrefixPct >= 40) {
      shortExplanation += ` with prompt caching on ${wl.repeatedPrefixPct}% repeated prefix.`;
    } else {
      shortExplanation += ` while meeting your "${wl.qualityRequirement}" requirement.`;
    }

    return {
      workloadId: wl.id,
      workloadLabel: wl.label || wl.taskType,
      taskType: wl.taskType,
      currentModel,
      recommendedModel,
      currentMonthlyCost: currentCost,
      optimizedMonthlyCost: optimizedCost,
      monthlySavings: lineSavings,
      shortExplanation,
      topOptions: scoredOptions,
    };
  });

  const totalSavings = workloadResults.reduce((acc, r) => acc + r.monthlySavings, 0);
  const optimizedMonthlySpend = Math.max(0, totalCurrentSpend - totalSavings);
  const savingsPercentage =
    totalCurrentSpend > 0 ? (totalSavings / totalCurrentSpend) * 100 : 0;

  const breakdown: OptimizationBreakdownData = {
    modelDowngrade: totalModelDowngradeSavings,
    promptCaching: totalPromptCachingSavings,
    batchPricing: totalBatchPricingSavings,
    intelligentRouting: totalIntelligentRoutingSavings,
    committedCapacity: totalCommittedCapacitySavings,
  };

  return {
    id: `tw-${Math.random().toString(36).slice(2, 8)}`,
    analyzedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    isIllustrativeMock: true,
    currentMonthlySpend: totalCurrentSpend,
    optimizedMonthlySpend,
    potentialMonthlySavings: totalSavings,
    annualSavings: totalSavings * 12,
    savingsPercentage,
    breakdown,
    workloadResults,
  };
}
