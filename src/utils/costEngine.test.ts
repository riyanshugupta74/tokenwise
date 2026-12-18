// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateInputTokenCost,
  calculateOutputTokenCost,
  calculateCurrentMonthlyCost,
  calculateWorkloadOptimization,
  getModelPricingById,
  runCostAnalysis,
} from './costEngine.ts';
import type { WorkloadLine } from '../types/index.ts';

const baseWorkload: WorkloadLine = {
  id: 'test-1',
  label: 'Support Chat',
  provider: 'openai',
  modelId: 'gpt-4o',
  requestsPerMonth: 100000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: 'Chat',
  qualityRequirement: 'Basic',
  repeatedPrefixPct: 50,
  batchEligiblePct: 40,
};

test('1. Basic input and output token cost', () => {
  const inputCost = calculateInputTokenCost(100000, 1000, 2.5);
  const outputCost = calculateOutputTokenCost(100000, 500, 10.0);
  assert.equal(inputCost, 250);
  assert.equal(outputCost, 500);

  const model = getModelPricingById('gpt-4o')!;
  assert.equal(calculateCurrentMonthlyCost(model, 100000, 1000, 500), 750);
});

test('2. Multiple workloads aggregation', () => {
  const wl2: WorkloadLine = {
    ...baseWorkload,
    id: 'test-2',
    label: 'Code Gen',
    modelId: 'claude-3-5-sonnet',
    qualityRequirement: 'High',
  };
  const result = runCostAnalysis([baseWorkload, wl2]);
  assert.equal(result.workloadResults.length, 2);
  assert.ok(result.currentMonthlySpend > 750);
});

test('3. Zero requests returns zero cost and zero savings', () => {
  const zeroWl: WorkloadLine = { ...baseWorkload, requestsPerMonth: 0 };
  const result = runCostAnalysis([zeroWl]);
  assert.equal(result.currentMonthlySpend, 0);
  assert.equal(result.optimizedMonthlySpend, 0);
  assert.equal(result.potentialMonthlySavings, 0);
});

test('4. Missing model pricing is handled safely', () => {
  const hostedWl: WorkloadLine = {
    ...baseWorkload,
    provider: 'hosted',
    modelId: 'hosted-llama-3-1-70b',
  };
  const result = runCostAnalysis([hostedWl]);
  assert.equal(result.hasUnavailablePricing, true);
  assert.equal(result.currentMonthlySpend, 0);
});

test('5. Prompt caching savings apply only to repeated prefix', () => {
  const noCacheWl: WorkloadLine = {
    ...baseWorkload,
    qualityRequirement: 'High',
    repeatedPrefixPct: 0,
    batchEligiblePct: 0,
  };
  const withCacheWl: WorkloadLine = {
    ...noCacheWl,
    repeatedPrefixPct: 50,
  };
  const resNoCache = calculateWorkloadOptimization(noCacheWl);
  const resWithCache = calculateWorkloadOptimization(withCacheWl);
  assert.equal(resNoCache.cachingSavings, 0);
  assert.ok(resWithCache.cachingSavings > 0);
});

test('6. Batch processing savings apply only to batch-eligible share', () => {
  const noBatchWl: WorkloadLine = {
    ...baseWorkload,
    qualityRequirement: 'High',
    repeatedPrefixPct: 0,
    batchEligiblePct: 0,
  };
  const withBatchWl: WorkloadLine = {
    ...noBatchWl,
    batchEligiblePct: 50,
  };
  const resNoBatch = calculateWorkloadOptimization(noBatchWl);
  const resWithBatch = calculateWorkloadOptimization(withBatchWl);
  assert.equal(resNoBatch.batchSavings, 0);
  assert.ok(resWithBatch.batchSavings > 0);
});

test('7. Model downgrade savings', () => {
  const res = calculateWorkloadOptimization({
    ...baseWorkload,
    repeatedPrefixPct: 0,
    batchEligiblePct: 0,
  });
  assert.ok(res.downgradeSavings > 0);
  assert.notEqual(res.line.recommendedModel.id, 'gpt-4o');
});

test('8. No double-counting of optimization savings', () => {
  const res = calculateWorkloadOptimization(baseWorkload);
  const sumOfLevers = res.downgradeSavings + res.cachingSavings + res.batchSavings;
  assert.ok(Math.abs(sumOfLevers - res.line.monthlySavings) < 0.0001);
});

test('9. Optimized cost never becomes negative', () => {
  const extremeWl: WorkloadLine = {
    ...baseWorkload,
    repeatedPrefixPct: 100,
    batchEligiblePct: 100,
  };
  const res = runCostAnalysis([extremeWl]);
  assert.ok(res.optimizedMonthlySpend >= 0);
});

test('10. Total savings never exceed current cost', () => {
  const res = runCostAnalysis([baseWorkload]);
  assert.ok(res.potentialMonthlySavings <= res.currentMonthlySpend);
});

test('11. Models with insufficient context window are never recommended', () => {
  const longContextWl: WorkloadLine = {
    ...baseWorkload,
    avgInputTokens: 250000,
    avgOutputTokens: 1000,
    qualityRequirement: 'Basic',
  };
  const res = calculateWorkloadOptimization(longContextWl);
  // gpt-4o-mini has 128K context window, so it must NOT be recommended for 251K tokens
  const has128kModel = res.line.topOptions.some((o) => o.model.id === 'gpt-4o-mini');
  assert.equal(has128kModel, false);
});

test('12. Multimodal checkbox changes eligible models while keeping current cost identical', () => {
  const textWl: WorkloadLine = {
    ...baseWorkload,
    qualityRequirement: 'Basic',
    requiresMultimodal: false,
  };
  const multimodalWl: WorkloadLine = {
    ...textWl,
    requiresMultimodal: true,
  };

  const textRes = calculateWorkloadOptimization(textWl);
  const mmRes = calculateWorkloadOptimization(multimodalWl);

  // Current monthly cost must remain identical
  assert.equal(textRes.line.currentMonthlyCost, mmRes.line.currentMonthlyCost);

  // Text-only models must be excluded when requiresMultimodal is true
  const mmIds = mmRes.line.topOptions.map((o) => o.model.id);
  assert.equal(mmIds.includes('deepseek-v3'), false);
  assert.equal(mmIds.includes('mistral-small'), false);
  assert.equal(mmIds.includes('llama-3-3-70b-groq'), false);

  // Annual savings = monthly savings * 12
  const fullRes = runCostAnalysis([multimodalWl]);
  assert.equal(fullRes.annualSavings, fullRes.potentialMonthlySavings * 12);
});
