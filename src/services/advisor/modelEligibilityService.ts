import { MODEL_PRICING } from '../../data/pricing.ts';
import type { LLMModel } from '../../types/index.ts';
import type { AnalyzedRequirements } from './requirementAnalyzer.ts';

export function filterEligibleModels(req: AnalyzedRequirements): {
  eligible: LLMModel[];
  excludedReasons: { modelName: string; reason: string }[];
} {
  const eligible: LLMModel[] = [];
  const excludedReasons: { modelName: string; reason: string }[] = [];

  for (const model of MODEL_PRICING) {
    if (model.status === 'deprecated') {
      excludedReasons.push({ modelName: model.name, reason: 'Model is deprecated.' });
      continue;
    }
    if (!model.pricingAvailable) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Official pricing unavailable.',
      });
      continue;
    }

    const mm = (model.multimodalSupport ?? '').toLowerCase();
    if (req.inputModalities.includes('image') && !mm.includes('image')) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Does not support image input.',
      });
      continue;
    }
    if (req.inputModalities.includes('video') && !mm.includes('video')) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Does not support video input.',
      });
      continue;
    }
    if (req.inputModalities.includes('audio') && !mm.includes('audio')) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Does not support audio input.',
      });
      continue;
    }

    if (
      req.minContextTokens !== null &&
      (model.contextWindowTokens ?? 0) < req.minContextTokens
    ) {
      excludedReasons.push({
        modelName: model.name,
        reason: `Context window below required ${req.minContextTokens.toLocaleString()} tokens.`,
      });
      continue;
    }

    if (req.needsToolCalling && !model.toolCalling) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Tool calling support not verified.',
      });
      continue;
    }

    if (req.needsStructuredOutput && !model.structuredOutput) {
      excludedReasons.push({
        modelName: model.name,
        reason: 'Structured output support not verified.',
      });
      continue;
    }

    eligible.push(model);
  }

  return { eligible, excludedReasons };
}
