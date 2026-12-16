# TokenWise Automated Testing Guide

## 1. Testing Framework
TokenWise uses **Node.js built-in test runner (`node:test`)** with native TypeScript execution (`--experimental-strip-types` on Node 24+), requiring zero external test-runner overhead and no paid API calls.

## 2. Running Tests Locally

```bash
npm run lint        # Run oxlint
npm run type-check  # Run TypeScript compiler check (tsc -b)
npm run test        # Run all 26 unit & security tests
npm run build       # Run production Vite build
```

## 3. Test Coverage Areas
- **Cost Engine (`src/utils/costEngine.test.ts`)**: 10 tests covering token math, multi-workload aggregation, zero requests, unavailable pricing, prompt caching, batch processing, model downgrade, no double-counting, non-negative cost, and savings bounds.
- **AI Workload Schema & Handler (`src/utils/aiWorkloadSchema.test.ts`)**: 7 tests covering valid extraction, null handling for unknown values, unsupported providers, malformed JSON, empty input, >10,000-char input, and prompt-injection rejection.
- **Lead Capture & API (`src/utils/leadSchema.test.ts`)**: 4 tests covering email normalization, invalid email rejection, missing email `400`, and duplicate submission `409`.
- **Security (`src/utils/security.test.ts`)**: 5 tests covering `413` oversized request bodies, `405` non-POST rejection, `429` rate limiting, and `PublicReportData` privacy.

## 4. Known Limitations
- Unit tests mock HTTP request/response objects and do not call live Gemini, Resend, or Supabase endpoints.
