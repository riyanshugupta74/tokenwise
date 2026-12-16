# TokenWise Build Log

> **Note**: This workspace is not initialized as a Git repository, so exact per-day calendar dates and hours worked outside the current session require manual completion.

# Day 1 – [Manual completion required]
**Hours worked:** [Manual completion required]

### Work completed
- Project scaffolding (Vite + React + TypeScript + Tailwind CSS v4).
- Landing page (`/`) with hero preview, provider strip, optimization levers, and FAQ.

### Technical decisions
- Selected Tailwind CSS v4 and Lucide React for a clean Stripe/Linear-inspired UI.

### Challenges
- [Manual completion required]

### Next steps
- Build multi-step Workload Analyzer (`/analyze`).

# Day 2 – [Manual completion required]
**Hours worked:** [Manual completion required]

### Work completed
- Workload Analyzer (`/analyze`) with multi-line workload cards, validation, and `localStorage` persistence.

### Technical decisions
- Separated workload types into `src/types/index.ts`.

### Challenges
- [Manual completion required]

### Next steps
- Build Results Dashboard (`/results`) and Public Report (`/report/:id`).

# Day 3 – [Manual completion required]
**Hours worked:** [Manual completion required]

### Work completed
- Results Dashboard (`/results`) with Recharts visualization, model comparison table, and Public Report (`/report/:id`).

### Technical decisions
- Created `PublicReportData` type to strictly exclude PII from public reports.

### Challenges
- [Manual completion required]

### Next steps
- Implement deterministic cost calculation engine.

# Day 4 – [Manual completion required]
**Hours worked:** [Manual completion required]

### Work completed
- Deterministic cost engine (`src/utils/costEngine.ts`), centralized pricing (`src/data/pricing.ts`), `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and 10 unit tests.

### Technical decisions
- Applied optimizations sequentially to prevent double-counting.

### Challenges
- [Manual completion required]

### Next steps
- Integrate Supabase PostgreSQL and RLS.

# Day 5 – [Manual completion required]
**Hours worked:** [Manual completion required]

### Work completed
- Supabase schema & RLS (`001_initial_schema.sql`), `DATABASE.md`, and server-side endpoints (`/api/ai/parse-workloads` with Gemini + Zod, `/api/leads` with Resend).

### Technical decisions
- Kept `GEMINI_API_KEY`, `RESEND_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` strictly server-side.

### Challenges
- [Manual completion required]

### Next steps
- Security hardening, CI/CD, performance optimization, and documentation.

# Day 6 – 2026-12-16
**Hours worked:** [Manual completion required]

### Work completed
- Security hardening (`002_security_hardening.sql`, `vercel.json` CSP/headers, `SECURITY.md`).
- GitHub Actions CI (`.github/workflows/ci.yml`), 26 passing unit/security tests, and route-level code splitting (`PERFORMANCE.md`).
- Engineering documentation (`README.md`, `ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`).

### Technical decisions
- Used `React.lazy` to reduce initial JS bundle from `764.78 kB` to `271.43 kB`.

### Challenges
- Lighthouse CLI was not available in the sandboxed environment.

### Next steps
- Initialize Git repository, deploy to Vercel, and run Lighthouse audit.
