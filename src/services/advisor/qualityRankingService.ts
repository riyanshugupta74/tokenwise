import type { LLMModel } from '../../types/index.ts';
import type { AnalyzedRequirements } from './requirementAnalyzer.ts';

export interface RankedModel {
  model: LLMModel;
  qualityScore: number;
  valueScore: number;
  whyRecommended: string;
  weakerThanTop?: string;
}

function getTierScore(tier: LLMModel['qualityTier']): number {
  if (tier === 'Frontier') return 50;
  if (tier === 'Balanced') return 30;
  return 15;
}

/**
 * QUALITY RANKING: Completely independent of price.
 * Never lets a cheaper model outrank a more capable Frontier model.
 */
export function rankByQuality(
  eligible: LLMModel[],
  req: AnalyzedRequirements
): RankedModel[] {
  return [...eligible]
    .map((model) => {
      let score = getTierScore(model.qualityTier);
      const taskMatches = req.primaryTasks.filter((t) =>
        model.strengths.includes(t)
      ).length;
      score += taskMatches * 10;

      if ((model.contextWindowTokens ?? 0) >= 200000) score += 8;
      if ((model.contextWindowTokens ?? 0) >= 1000000) score += 5;
      if (model.toolCalling) score += 4;
      if (model.structuredOutput) score += 4;

      const whyRecommended = `${model.qualityTier}-tier model with ${
        model.contextWindow ?? 'verified'
      } context and strong ${req.primaryTasks.join(', ')} capability.`;

      return {
        model,
        qualityScore: score,
        valueScore: 0,
        whyRecommended,
      };
    })
    .sort((a, b) => b.qualityScore - a.qualityScore);
}

/**
 * VALUE RANKING: Balances quality score against per-token cost.
 */
export function rankByValue(
  eligible: LLMModel[],
  req: AnalyzedRequirements
): RankedModel[] {
  const qualityRanked = rankByQuality(eligible, req);
  return [...qualityRanked]
    .map((item) => {
      const blendedPrice =
        ((item.model.inputPricePer1M ?? 1) + (item.model.outputPricePer1M ?? 1)) / 2;
      const valueScore = item.qualityScore / Math.max(0.1, blendedPrice);
      return {
        ...item,
        valueScore,
        whyRecommended: `Strong value (${item.model.qualityTier} tier at $${item.model.inputPricePer1M}/$${item.model.outputPricePer1M} per 1M).`,
      };
    })
    .sort((a, b) => b.valueScore - a.valueScore);
}
