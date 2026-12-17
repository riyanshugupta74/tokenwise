# TokenWise Build Log

> **Note**: Exact hours worked are marked `[Manual completion required]` where not recorded. Dates below are taken directly from `git log` and local workspace timestamps.

## 2026-12-16
**Hours worked:** [Manual completion required]

### Work completed
- Initialized project (`85d98a3`, `a396355`): React 19, TypeScript, Vite 8, Tailwind CSS v4, Landing Page (`/`), Workload Analyzer (`/analyze`), Results Dashboard (`/results`), and Public Report (`/report/:id`).
- Implemented deterministic cost engine (`src/utils/costEngine.ts`), centralized pricing (`src/data/pricing.ts`), `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and unit tests.
- Added Supabase PostgreSQL schema & RLS (`001_initial_schema.sql`, `002_security_hardening.sql`), `POST /api/ai/parse-workloads` (Gemini + Zod), and `POST /api/leads` (Supabase + Resend).
- Added GitHub Actions CI (`.github/workflows/ci.yml`), `SECURITY.md`, `PERFORMANCE.md`, and engineering/entrepreneurial documentation.

### Bugs fixed
- `6ec7b60`: Added SPA rewrite rule to `vercel.json` for `/analyze`, `/results`, and `/report/:id`.
- `ddf0153`: Switched Gemini model to `gemini-3.5-flash-lite` and added `--env-file-if-exists=.env` to `npm start`.
- `a47d027`: Mapped Gemini field aliases (`taskName`, `monthlyRequests`, `modelName`) before Zod validation.
- `4c86732`: Guarded `report_id` UUID format in `api/leads.ts`.

## 2026-12-17
**Hours worked:** [Manual completion required]

### Work completed (uncommitted locally)
- Simplified `/analyze` (`WorkloadCard.tsx`) with plain-English labels, helper text, live monthly cost preview, and collapsible **Advanced Optimization Settings**.
- Added smart duplicate workload detection (`src/utils/duplicateDetection.ts`) and `MergeWorkloadModal.tsx`.
- Added optional `phone` field to lead capture (`003_add_lead_phone.sql`, `leadSchema.ts`, `api/leads.ts`, `ResultsPage.tsx`).

### Bugs fixed
- Removed `.select('id').single()` from `api/leads.ts` insert so `leads` works without `SELECT` permissions.
