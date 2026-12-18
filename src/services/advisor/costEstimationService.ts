import type { LLMModel } from '../../types/index.ts';

export interface UsageEstimateInput {
  monthlyRequests?: number;
  avgInputTokens?: number;
  avgOutputTokens?: number;
}

export interface ModelCostEstimate {
  modelId: string;
  modelName: string;
  monthlyCost: number | null;
  isIllustrativeAssumption: boolean;
  note: string;
}

export function estimateModelMonthlyCost(
  model: LLMModel,
  usage?: UsageEstimateInput
): ModelCostEstimate {
  if (
    !model.pricingAvailable ||
    model.inputPricePer1M === null ||
    model.outputPricePer1M === null
  ) {
    return {
      modelId: model.id,
      modelName: model.name,
      monthlyCost: null,
      isIllustrativeAssumption: false,
      note: 'Official pricing unavailable.',
    };
  }

  if (
    !usage?.monthlyRequests ||
    !usage?.avgInputTokens ||
    !usage?.avgOutputTokens
  ) {
    return {
      modelId: model.id,
      modelName: model.name,
      monthlyCost: null,
      isIllustrativeAssumption: false,
      note: 'Usage volume not specified — provide monthly requests & token counts for an estimate.',
    };
  }

  const inputCost =
    (usage.monthlyRequests * usage.avgInputTokens * model.inputPricePer1M) /
    1_000_000;
  const outputCost =
    (usage.monthlyRequests * usage.avgOutputTokens * model.outputPricePer1M) /
    1_000_000;

  return {
    modelId: model.id,
    modelName: model.name,
    monthlyCost: inputCost + outputCost,
    isIllustrativeAssumption: false,
    note: `Based on ${usage.monthlyRequests.toLocaleString()} req/mo.`,
  };
}
