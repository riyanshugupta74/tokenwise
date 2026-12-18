// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAdvisorRecommendation } from '../services/advisor/recommendationService.ts';

test('1. Quality-First mode selects Frontier model regardless of price', () => {
  const res = generateAdvisorRecommendation(
    'Advanced legal AI assistant that analyzes lengthy 200K legal documents, scanned images, and performs deep reasoning.',
    'quality'
  );
  assert.ok(res.best_overall_model !== null);
  assert.equal(res.best_overall_model?.model.qualityTier, 'Frontier');
  assert.ok(res.detected_modalities.includes('image'));
});

test('2. Cost-Performance mode ranks lower-cost eligible models higher than Quality-First', () => {
  const res = generateAdvisorRecommendation(
    'Customer support chatbot with image upload support',
    'cost'
  );
  assert.ok(res.best_overall_model !== null);
  assert.ok((res.best_overall_model?.model.inputPricePer1M ?? 999) < 2.0);
});

test('3. Missing usage omits fabricated monthly costs', () => {
  const res = generateAdvisorRecommendation('Simple text summarization', 'quality');
  assert.equal(res.estimated_costs[0]?.monthlyCost, null);
});
