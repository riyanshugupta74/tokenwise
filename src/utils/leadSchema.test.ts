// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import { LeadCaptureSchema } from './leadSchema.ts';
import handler from '../../api/leads.ts';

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

test('1. Valid lead submission normalizes email', () => {
  const parsed = LeadCaptureSchema.safeParse({
    email: '  Alice@Company.COM ',
    companyName: 'Acme AI',
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.email, 'alice@company.com');
  }
});

test('2. Invalid email is rejected', () => {
  const parsed = LeadCaptureSchema.safeParse({ email: 'not-an-email' });
  assert.equal(parsed.success, false);
});

test('3. Missing required email returns 400 from handler', async () => {
  const res = createMockRes();
  await handler({ method: 'POST', body: { companyName: 'Acme' }, headers: {} }, res);
  assert.equal(res.statusCode, 400);
});

test('4. Duplicate submission within window returns 409', async () => {
  const res1 = createMockRes();
  await handler(
    {
      method: 'POST',
      body: { email: 'dup@company.com', reportId: 'rep-1' },
      headers: { 'x-forwarded-for': '10.0.0.1' },
    },
    res1
  );
  // First call hits 503 (no Supabase env in test), second call hits 409 duplicate
  const res2 = createMockRes();
  await handler(
    {
      method: 'POST',
      body: { email: 'dup@company.com', reportId: 'rep-1' },
      headers: { 'x-forwarded-for': '10.0.0.2' },
    },
    res2
  );
  assert.equal(res2.statusCode, 409);
});
