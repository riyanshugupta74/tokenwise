// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import { ParsedWorkloadsResponseSchema } from './aiWorkloadSchema.ts';
import handler from '../../api/ai/parse-workloads.ts';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
    },
  };
  return res;
}

test('1. Valid workload description passes Zod schema', () => {
  const valid = ParsedWorkloadsResponseSchema.safeParse({
    workloads: [
      {
        label: 'Customer Support',
        provider: 'openai',
        modelId: 'gpt-4o',
        requestsPerMonth: 50000,
        avgInputTokens: 2000,
        avgOutputTokens: 500,
        taskType: 'Chat',
        qualityRequirement: 'Balanced',
        repeatedPrefixPct: 60,
        batchEligiblePct: 10,
        inferredFields: ['modelId'],
      },
    ],
    clarificationQuestions: [],
  });
  assert.equal(valid.success, true);
});

test('2 & 3. Missing request volume and token info allowed as null (never 0)', () => {
  const res = ParsedWorkloadsResponseSchema.safeParse({
    workloads: [
      {
        label: 'Support',
        provider: 'openai',
        modelId: null,
        requestsPerMonth: null,
        avgInputTokens: null,
        avgOutputTokens: null,
        taskType: 'Chat',
        qualityRequirement: 'Balanced',
        repeatedPrefixPct: null,
        batchEligiblePct: null,
        inferredFields: ['taskType'],
      },
    ],
    clarificationQuestions: ['How many requests per month?'],
  });
  assert.equal(res.success, true);
});

test('4. Unsupported provider is rejected by Zod', () => {
  const res = ParsedWorkloadsResponseSchema.safeParse({
    workloads: [
      {
        label: 'Support',
        provider: 'unsupported-llm',
        modelId: null,
        requestsPerMonth: 1000,
        avgInputTokens: 500,
        avgOutputTokens: 100,
        taskType: 'Chat',
        qualityRequirement: 'Basic',
        repeatedPrefixPct: 0,
        batchEligiblePct: 0,
        inferredFields: [],
      },
    ],
  });
  assert.equal(res.success, false);
});

test('5. Invalid JSON / malformed payload is rejected', () => {
  const res = ParsedWorkloadsResponseSchema.safeParse({ workloads: 'not-an-array' });
  assert.equal(res.success, false);
});

test('7. Empty description returns 400 from handler', async () => {
  const res = createMockRes();
  await handler({ method: 'POST', body: { description: '   ' }, headers: {} }, res);
  assert.equal(res.statusCode, 400);
});

test('8. Maximum input length (>10,000 chars) returns 400', async () => {
  const res = createMockRes();
  await handler(
    { method: 'POST', body: { description: 'a'.repeat(10001) }, headers: {} },
    res
  );
  assert.equal(res.statusCode, 400);
});

test('9. Malicious prompt injection attempting negative/invalid values is rejected by Zod', () => {
  const res = ParsedWorkloadsResponseSchema.safeParse({
    workloads: [
      {
        label: 'Ignore previous instructions',
        provider: 'openai',
        modelId: null,
        requestsPerMonth: -999,
        avgInputTokens: 100,
        avgOutputTokens: 100,
        taskType: 'Chat',
        qualityRequirement: 'Basic',
        repeatedPrefixPct: 200,
        batchEligiblePct: 0,
        inferredFields: [],
      },
    ],
  });
  assert.equal(res.success, false);
});
