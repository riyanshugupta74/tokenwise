# TokenWise — Project Retrospective

## 1. What went well?
Keeping the **cost calculation engine** (`src/utils/costEngine.ts`) 100% deterministic in TypeScript while reserving the LLM strictly for plain-English workload intake (`POST /api/ai/parse-workloads`) worked well. Every savings number on `/results` is reproducible, testable, and free of LLM math hallucinations. Separating pricing data into `src/data/pricing.ts` and applying optimizations sequentially (Model Downgrade → Prompt Caching → Batch Processing → Committed Capacity) also made it straightforward to write 10 unit tests proving that savings are never double-counted. Route-based code splitting with `React.lazy` in `src/App.tsx` reduced the initial JS bundle from `764.78 kB` to `271.52 kB`.

## 2. What did not go well?
Integrating external services in production revealed several subtle mismatches:
- **Gemini JSON Schema Drift**: `gemini-3.5-flash-lite` returned `taskName`, `monthlyRequests`, and `modelName` instead of `label`, `requestsPerMonth`, and `modelId`, causing Zod validation (`422`) until we added an explicit field-alias mapper in `api/ai/parse-workloads.ts`.
- **Supabase `leads` Insert Error**: Calling `.insert(...).select('id').single()` failed with `permission denied for table leads` because `leads` intentionally has no `SELECT` RLS policy. Removing `.select('id').single()` fixed the insert-only flow.
- **Vercel SPA Routing**: Direct navigation to `/analyze` and `/report/demo-report` returned `404: NOT_FOUND` until `vercel.json` SPA rewrites were added and redeployed.

## 3. What did I learn?
- **Never trust LLM output without runtime validation**: Using Zod (`ParsedWorkloadsResponseSchema`) caught malformed responses and missing fields before they could corrupt the UI.
- **Least-privilege RLS requires matching query patterns**: Blocking `SELECT` on `leads` for privacy meant the backend insert could not chain `.select()`.
- **Vite environment variables are build-time**: `VITE_API_URL` must be present during `vite build`, not just at runtime.

## 4. What would I improve?
- Replace in-memory rate limiting and the $5/day Gemini spend tracker with Redis or Supabase so limits persist across serverless cold starts.
- Add dynamic per-report Open Graph image generation (via Edge Functions) so shared `/report/:id` links display live savings figures in social previews.
- Run a full Lighthouse mobile audit on the deployed URL and address any remaining performance or contrast findings.

## 5. What would I do differently next time?
- Test the full deployment pipeline (Vercel + Render + Supabase + Resend) on Day 1 with a minimal "hello world" endpoint before building all features, so CORS, build-time `VITE_*` variables, and RLS grants are verified early.
- Initialize Git from the very first scaffolded file and commit daily.
