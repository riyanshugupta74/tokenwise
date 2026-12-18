import { MODEL_PRICING } from '../data/pricing.ts';
import type {
  AnalysisResult,
  LLMModel,
  ModelRecommendationOption,
  OptimizationBreakdownData,
  QualityRequirement,
  WorkloadAnalysisLine,
  WorkloadLine,
} from '../types';

export function getModelPricingById(modelId: string): LLMModel | undefined {
  return MODEL_PRICING.find((m) => m.id === modelId);
}

export function calculateInputTokenCost(
  requestsPerMonth: number,
  avgInputTokens: number,
  inputPricePer1M: number
): number {
  if (requestsPerMonth <= 0 || avgInputTokens <= 0 || inputPricePer1M < 0) return 0;
  return (requestsPerMonth * avgInputTokens * inputPricePer1M) / 1_000_000;
}

export function calculateOutputTokenCost(
  requestsPerMonth: number,
  avgOutputTokens: number,
  outputPricePer1M: number
): number {
  if (requestsPerMonth <= 0 || avgOutputTokens <= 0 || outputPricePer1M < 0) return 0;
  return (requestsPerMonth * avgOutputTokens * outputPricePer1M) / 1_000_000;
}

export function calculateCurrentMonthlyCost(
  model: LLMModel,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number | null {
  if (
    !model.pricingAvailable ||
    model.inputPricePer1M === null ||
    model.outputPricePer1M === null
  ) {
    return null;
  }
  const inputCost = calculateInputTokenCost(
    requestsPerMonth,
    avgInputTokens,
    model.inputPricePer1M
  );
  const outputCost = calculateOutputTokenCost(
    requestsPerMonth,
    avgOutputTokens,
    model.outputPricePer1M
  );
  return inputCost + outputCost;
}

function isQualityCompatible(
  model: LLMModel,
  requirement: QualityRequirement
): boolean {
  if (requirement === 'High' || requirement === 'Must Stay Frontier') {
    return model.qualityTier === 'Frontier';
  }
  if (requirement === 'Balanced' || requirement === 'Good Enough Is Fine') {
    return model.qualityTier === 'Frontier' || model.qualityTier === 'Balanced';
  }
  // Basic / Cheapest That Works allows all tiers
  return true;
}

function isCapacityCompatible(model: LLMModel, workload: WorkloadLine): boolean {
  if (model.status === 'deprecated') return false;
  if (workload.requiresMultimodal) {
    const mm = (model.multimodalSupport ?? '').toLowerCase();
    if (!mm.includes('image') && !mm.includes('video') && !mm.includes('audio')) {
      return false;
    }
  }
  const totalTokens = workload.avgInputTokens + workload.avgOutputTokens;
  if (model.contextWindowTokens !== undefined && totalTokens > model.contextWindowTokens) {
    return false;
  }
  if (model.maxOutputTokens !== undefined && workload.avgOutputTokens > model.maxOutputTokens) {
    return false;
  }
  return true;
}

export function recommendModelsForWorkload(
  workload: WorkloadLine,
  currentCost: number
): ModelRecommendationOption[] {
  const currentModel = getModelPricingById(workload.modelId);
  const candidates = MODEL_PRICING.filter(
    (m) =>
      m.pricingAvailable &&
      m.inputPricePer1M !== null &&
      m.outputPricePer1M !== null &&
      isQualityCompatible(m, workload.qualityRequirement) &&
      isCapacityCompatible(m, workload)
  );

  const scored = candidates
    .map((model) => {
      const baseCost =
        calculateCurrentMonthlyCost(
          model,
          workload.requestsPerMonth,
          workload.avgInputTokens,
          workload.avgOutputTokens
        ) ?? currentCost;
      const savings = Math.max(0, currentCost - baseCost);
      const savingsPct = currentCost > 0 ? (savings / currentCost) * 100 : 0;

      const hasTaskStrength = model.strengths.includes(workload.taskType);
      const hasToolParity = !currentModel?.toolCalling || Boolean(model.toolCalling);
      const hasStructuredParity =
        !currentModel?.structuredOutput || Boolean(model.structuredOutput);
      const fitScore =
        (hasTaskStrength ? 2 : 0) +
        (hasToolParity ? 1 : 0) +
        (hasStructuredParity ? 1 : 0);

      let reason = `Matches ${workload.qualityRequirement} quality & capacity for ${workload.taskType}.`;
      if (model.id === workload.modelId) {
        reason = 'Current baseline model; optimize via caching and batching.';
      } else if (hasTaskStrength && hasToolParity) {
        reason = `Strong ${workload.taskType} & tool/structured parity with ${Math.round(savingsPct)}% lower cost.`;
      } else if (model.qualityTier === 'Frontier') {
        reason = `Frontier-tier alternative with lower per-token pricing.`;
      }

      return {
        model,
        estimatedMonthlyCost: baseCost,
        estimatedSavings: savings,
        savingsPct,
        reason,
        isTopPick: false,
        fitScore,
      };
    })
    .sort((a, b) => {
      if (b.fitScore !== a.fitScore) return b.fitScore - a.fitScore;
      return a.estimatedMonthlyCost - b.estimatedMonthlyCost;
    })
    .slice(0, 6)
    .map(({ fitScore: _fitScore, ...rest }) => rest);

  if (scored.length > 0) {
    scored[0].isTopPick = true;
  }
  return scored;
}

/**
 * Deterministic sequential optimization pipeline (prevents double-counting):
 * 1. Model Downgrade: switch to best compatible model with verified pricing.
 * 2. Prompt Caching: apply cachedInputPricePer1M to repeatedPrefixPct of input tokens.
 * 3. Batch Processing: apply batchDiscountPct to batchEligiblePct of post-caching cost.
 * 4. Committed Capacity: separate 20% illustrative scenario on post-batching cost.
 */
export function calculateWorkloadOptimization(workload: WorkloadLine): {
  line: WorkloadAnalysisLine;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  committedCapacityScenarioSavings: number;
  pricingUnavailable: boolean;
} {
  const currentModel = getModelPricingById(workload.modelId) ?? MODEL_PRICING[0];
  const currentCost = calculateCurrentMonthlyCost(
    currentModel,
    workload.requestsPerMonth,
    workload.avgInputTokens,
    workload.avgOutputTokens
  );

  if (currentCost === null) {
    return {
      line: {
        workloadId: workload.id,
        workloadLabel: workload.label || workload.taskType,
        taskType: workload.taskType,
        currentModel,
        recommendedModel: currentModel,
        currentMonthlyCost: 0,
        optimizedMonthlyCost: 0,
        monthlySavings: 0,
        shortExplanation: `Pricing unavailable for ${currentModel.name}.`,
        topOptions: [],
      },
      downgradeSavings: 0,
      cachingSavings: 0,
      batchSavings: 0,
      committedCapacityScenarioSavings: 0,
      pricingUnavailable: true,
    };
  }

  const topOptions = recommendModelsForWorkload(workload, currentCost);
  const bestOption = topOptions[0];
  const recommendedModel =
    bestOption && bestOption.estimatedMonthlyCost < currentCost
      ? bestOption.model
      : currentModel;

  // Step 1: Model Downgrade
  const costAfterDowngrade =
    calculateCurrentMonthlyCost(
      recommendedModel,
      workload.requestsPerMonth,
      workload.avgInputTokens,
      workload.avgOutputTokens
    ) ?? currentCost;
  const downgradeSavings = Math.max(0, currentCost - costAfterDowngrade);

  // Step 2: Prompt Caching (only on repeatedPrefixPct of input tokens, never double-counted)
  const prefixShare = Math.min(100, Math.max(0, workload.repeatedPrefixPct)) / 100;
  let costAfterCaching = costAfterDowngrade;
  if (
    recommendedModel.supportsCaching &&
    recommendedModel.cachedInputPricePer1M != null &&
    recommendedModel.inputPricePer1M != null &&
    recommendedModel.outputPricePer1M != null &&
    prefixShare > 0
  ) {
    const normalInputTokens = workload.avgInputTokens * (1 - prefixShare);
    const cachedInputTokens = workload.avgInputTokens * prefixShare;
    const normalInputCost = calculateInputTokenCost(
      workload.requestsPerMonth,
      normalInputTokens,
      recommendedModel.inputPricePer1M
    );
    const cachedInputCost = calculateInputTokenCost(
      workload.requestsPerMonth,
      cachedInputTokens,
      recommendedModel.cachedInputPricePer1M
    );
    const outputCost = calculateOutputTokenCost(
      workload.requestsPerMonth,
      workload.avgOutputTokens,
      recommendedModel.outputPricePer1M
    );
    costAfterCaching = Math.min(
      costAfterDowngrade,
      normalInputCost + cachedInputCost + outputCost
    );
  }
  const cachingSavings = Math.max(0, costAfterDowngrade - costAfterCaching);

  // Step 3: Batch Processing (only on batchEligiblePct of post-caching cost)
  const batchShare = Math.min(100, Math.max(0, workload.batchEligiblePct)) / 100;
  let costAfterBatch = costAfterCaching;
  if (
    recommendedModel.supportsBatch &&
    recommendedModel.batchDiscountPct != null &&
    batchShare > 0
  ) {
    const discountRate = recommendedModel.batchDiscountPct / 100;
    costAfterBatch = costAfterCaching * (1 - batchShare * discountRate);
  }
  const batchSavings = Math.max(0, costAfterCaching - costAfterBatch);

  // Clamp final optimized cost and total savings
  const optimizedMonthlyCost = Math.max(0, costAfterBatch);
  const monthlySavings = Math.min(
    currentCost,
    Math.max(0, currentCost - optimizedMonthlyCost)
  );

  // Step 4: Committed Capacity (separate 20% illustrative scenario)
  const committedCapacityScenarioSavings = optimizedMonthlyCost * 0.2;

  const shortExplanation =
    recommendedModel.id === currentModel.id
      ? `Keep ${currentModel.name} and apply prompt caching (${workload.repeatedPrefixPct}%) & batching (${workload.batchEligiblePct}%).`
      : `Switch from ${currentModel.name} to ${recommendedModel.name} for ${workload.taskType.toLowerCase()} while meeting "${workload.qualityRequirement}" quality.`;

  return {
    line: {
      workloadId: workload.id,
      workloadLabel: workload.label || workload.taskType,
      taskType: workload.taskType,
      currentModel,
      recommendedModel,
      currentMonthlyCost: currentCost,
      optimizedMonthlyCost,
      monthlySavings,
      shortExplanation,
      topOptions,
    },
    downgradeSavings,
    cachingSavings,
    batchSavings,
    committedCapacityScenarioSavings,
    pricingUnavailable: false,
  };
}

export function runCostAnalysis(workloads: WorkloadLine[]): AnalysisResult & {
  hasUnavailablePricing: boolean;
} {
  let totalCurrentSpend = 0;
  let totalOptimizedSpend = 0;
  let totalDowngrade = 0;
  let totalCaching = 0;
  let totalBatch = 0;
  let totalCommitted = 0;
  let hasUnavailablePricing = false;

  const workloadResults: WorkloadAnalysisLine[] = workloads.map((wl) => {
    const res = calculateWorkloadOptimization(wl);
    if (res.pricingUnavailable) hasUnavailablePricing = true;
    totalCurrentSpend += res.line.currentMonthlyCost;
    totalOptimizedSpend += res.line.optimizedMonthlyCost;
    totalDowngrade += res.downgradeSavings;
    totalCaching += res.cachingSavings;
    totalBatch += res.batchSavings;
    totalCommitted += res.committedCapacityScenarioSavings;
    return res.line;
  });

  const potentialMonthlySavings = Math.min(
    totalCurrentSpend,
    Math.max(0, totalCurrentSpend - totalOptimizedSpend)
  );
  const savingsPercentage =
    totalCurrentSpend > 0 ? (potentialMonthlySavings / totalCurrentSpend) * 100 : 0;

  const breakdown: OptimizationBreakdownData = {
    modelDowngrade: totalDowngrade,
    promptCaching: totalCaching,
    batchPricing: totalBatch,
    intelligentRouting: 0,
    committedCapacity: totalCommitted,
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
    optimizedMonthlySpend: Math.max(0, totalOptimizedSpend),
    potentialMonthlySavings,
    annualSavings: potentialMonthlySavings * 12,
    savingsPercentage,
    breakdown,
    workloadResults,
    hasUnavailablePricing,
  };
}
