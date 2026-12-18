import { analyzeRequirements, type AnalyzedRequirements } from './requirementAnalyzer.ts';
import { filterEligibleModels } from './modelEligibilityService.ts';
import {
  rankByQuality,
  rankByValue,
  type RankedModel,
} from './qualityRankingService.ts';
import {
  estimateModelMonthlyCost,
  type ModelCostEstimate,
  type UsageEstimateInput,
} from './costEstimationService.ts';

export type AdvisorMode = 'quality' | 'cost';

export interface AdvisorRecommendationResponse {
  analyzed_requirements: AnalyzedRequirements;
  detected_modalities: string[];
  critical_requirements: string[];
  best_overall_model: RankedModel | null;
  top_alternative_models: RankedModel[];
  quality_ranking: RankedModel[];
  value_ranking: RankedModel[];
  estimated_costs: ModelCostEstimate[];
  excluded_models: { modelName: string; reason: string }[];
  limitations: string[];
  documentation_sources: { modelName: string; url: string; lastVerifiedDate: string }[];
}

export function generateAdvisorRecommendation(
  description: string,
  mode: AdvisorMode,
  usage?: UsageEstimateInput
): AdvisorRecommendationResponse {
  const analyzed = analyzeRequirements(description);
  const { eligible, excludedReasons } = filterEligibleModels(analyzed);

  const qualityRanking = rankByQuality(eligible, analyzed);
  const valueRanking = rankByValue(eligible, analyzed);

  const primaryRanking = mode === 'quality' ? qualityRanking : valueRanking;
  const bestOverall = primaryRanking[0] ?? null;
  const alternatives = primaryRanking.slice(1, 4).map((alt) => {
    let weakerThanTop = 'Different provider ecosystem.';
    if (bestOverall) {
      if (
        bestOverall.model.qualityTier === 'Frontier' &&
        alt.model.qualityTier !== 'Frontier'
      ) {
        weakerThanTop = `Lower quality tier (${alt.model.qualityTier} vs Frontier).`;
      } else if (
        (bestOverall.model.contextWindowTokens ?? 0) >
        (alt.model.contextWindowTokens ?? 0)
      ) {
        weakerThanTop = `Smaller context window (${alt.model.contextWindow ?? 'unknown'} vs ${bestOverall.model.contextWindow ?? 'unknown'}).`;
      }
    }
    return { ...alt, weakerThanTop };
  });

  const criticalRequirements: string[] = [
    `Tasks: ${analyzed.primaryTasks.join(', ')}`,
    `Reasoning: ${analyzed.reasoningLevel}`,
    `Input modalities: ${analyzed.inputModalities.join(', ')}`,
  ];
  if (analyzed.minContextTokens) {
    criticalRequirements.push(
      `Minimum context: ${analyzed.minContextTokens.toLocaleString()} tokens`
    );
  }

  const limitations: string[] = [];
  if (eligible.length === 0) {
    limitations.push(
      'No models in the current catalog satisfy all critical requirements simultaneously.'
    );
  }
  if (!usage?.monthlyRequests) {
    limitations.push(
      'Monthly cost estimates are omitted because expected request/token volume was not provided.'
    );
  }
  limitations.push(
    'Benchmark scores are not fabricated; where formal domain benchmarks are unavailable, suitability is based on verified provider specifications.'
  );

  return {
    analyzed_requirements: analyzed,
    detected_modalities: analyzed.inputModalities,
    critical_requirements: criticalRequirements,
    best_overall_model: bestOverall,
    top_alternative_models: alternatives,
    quality_ranking: qualityRanking,
    value_ranking: valueRanking,
    estimated_costs: primaryRanking.map((r) =>
      estimateModelMonthlyCost(r.model, usage)
    ),
    excluded_models: excludedReasons,
    limitations,
    documentation_sources: primaryRanking.map((r) => ({
      modelName: r.model.name,
      url: r.model.pricingSourceUrl,
      lastVerifiedDate: r.model.lastVerifiedDate,
    })),
  };
}
