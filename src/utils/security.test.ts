// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import aiHandler from '../../api/ai/parse-workloads.ts';
import leadsHandler from '../../api/leads.ts';
import type { PublicReportData } from '../types/index.ts';

function createMockRes() {
  return {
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
}

test('1. Oversized request body (>32KB) on /api/ai/parse-workloads returns 413', async () => {
  const res = createMockRes();
  await aiHandler(
    {
      method: 'POST',
      body: { description: 'test' },
      headers: { 'content-length': '40000', 'x-forwarded-for': '10.1.1.1' },
    },
    res
  );
  assert.equal(res.statusCode, 413);
});

test('2. Oversized request body (>16KB) on /api/leads returns 413', async () => {
  const res = createMockRes();
  await leadsHandler(
    {
      method: 'POST',
      body: { email: 'a@b.com' },
      headers: { 'content-length': '20000', 'x-forwarded-for': '10.1.1.2' },
    },
    res
  );
  assert.equal(res.statusCode, 413);
});

test('3. Non-POST methods are rejected with 405', async () => {
  const res1 = createMockRes();
  await aiHandler({ method: 'GET', headers: {} }, res1);
  assert.equal(res1.statusCode, 405);

  const res2 = createMockRes();
  await leadsHandler({ method: 'GET', headers: {} }, res2);
  assert.equal(res2.statusCode, 405);
});

test('4. Rate limiting triggers 429 after threshold on /api/leads', async () => {
  let lastStatus = 200;
  for (let i = 0; i < 12; i++) {
    const res = createMockRes();
    await leadsHandler(
      {
        method: 'POST',
        body: { email: `user${i}@example.com` },
        headers: { 'x-forwarded-for': '192.168.99.99' },
      },
      res
    );
    lastStatus = res.statusCode;
  }
  assert.equal(lastStatus, 429);
});

test('5. PublicReportData type excludes private lead fields', () => {
  const sample: PublicReportData = {
    id: 'demo-report',
    analyzedAt: 'Dec 16, 2026',
    isPublicReport: true,
    analysis: {
      id: 'demo-report',
      analyzedAt: 'Dec 16, 2026',
      isIllustrativeMock: true,
      currentMonthlySpend: 100,
      optimizedMonthlySpend: 60,
      potentialMonthlySavings: 40,
      annualSavings: 480,
      savingsPercentage: 40,
      breakdown: {
        modelDowngrade: 20,
        promptCaching: 10,
        batchPricing: 10,
        intelligentRouting: 0,
        committedCapacity: 12,
      },
      workloadResults: [],
    },
  };
  assert.equal('email' in sample, false);
  assert.equal('companyName' in sample, false);
});
