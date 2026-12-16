# TokenWise System Architecture

## Table of Contents
1. [System Diagram](#system-diagram)
2. [Frontend Architecture](#frontend-architecture)
3. [Backend & API Architecture](#backend--api-architecture)
4. [Database Architecture](#database-architecture)
5. [Core Flows](#core-flows)
6. [Scaling to 10,000 Reports/Day (Future Proposal)](#scaling-to-10000-reportsday-future-proposal)

---

## System Diagram

```mermaid
flowchart LR
  User["User Browser (React + Vite)"] -->|"Route /analyze, /results"| Engine["Deterministic Cost Engine (TS)"]
  User -->|"POST /api/ai/parse-workloads"| AI["Serverless AI Endpoint"]
  AI -->|"Redacted prompt + Zod"| Gemini["Google Gemini 2.0 Flash"]
  User -->|"POST /api/leads"| LeadsAPI["Serverless Leads Endpoint"]
  LeadsAPI -->|"Service Role Key"| Supabase[("Supabase PostgreSQL + RLS")]
  LeadsAPI -->|"After DB insert"| Resend["Resend Email API"]
  User -->|"Public /report/:id"| Supabase
```

## Frontend Architecture
- **Routing & Code Splitting**: `src/App.tsx` uses `React.lazy` for `LandingPage`, `AnalyzePage`, `ResultsPage`, and `ReportPage`.
- **State & Persistence**: `AnalyzePage` persists workloads in `localStorage` (`tokenwise_workloads_v1`) and syncs to Supabase when configured.
- **Visualization**: `SavingsChart.tsx` uses Recharts, isolated in the lazy-loaded `ReportSummary` chunk.

## Backend & API Architecture
- **`POST /api/ai/parse-workloads`** (`api/ai/parse-workloads.ts`): Enforces 32KB body limit, 10,000-char input cap, 15 req/min/IP rate limit, $5/day spend cap, email redaction, `maxOutputTokens: 2048`, and strict Zod validation.
- **`POST /api/leads`** (`api/leads.ts`): Enforces 16KB body limit, 10 req/min/IP rate limit, 5-min duplicate window, Zod email normalization, Supabase insert, and Resend confirmation email.

## Database Architecture
See [DATABASE.md](DATABASE.md) and `supabase/migrations/` for `workloads`, `reports`, `leads`, and `pricing_models` with RLS enabled on all tables.

## Core Flows
1. **AI Workload Extraction**: User text → email redaction → Gemini `gemini-2.0-flash` → Zod validation → editable `AI-inferred` preview.
2. **Deterministic Cost Calculation**: `runCostAnalysis()` computes baseline cost, then sequentially applies Model Downgrade → Prompt Caching → Batch Processing, with Committed Capacity (20%) as a separate scenario.
3. **Lead Capture**: Form → `POST /api/leads` → Supabase `leads` insert → Resend confirmation email.
4. **Public Report**: `/report/:id` fetches `PublicReportData` (strictly excluding PII).

## Scaling to 10,000 Reports/Day (Future Proposal)
*Note: The items below are future architectural proposals, not currently implemented.*
- **Distributed Rate Limiting & Spend Tracking**: Move in-memory `Map` counters to Upstash Redis so limits persist across serverless instances.
- **Database Indexing**: Add B-tree indexes on `reports(created_at)` and `leads(email, report_id)` for fast lookups.
- **Caching**: Cache `pricing_models` at the edge (CDN/KV) with a 1-hour TTL.
- **Bottlenecks**: Primary latency bottleneck is Gemini API response time (~1–3s); primary cost bottleneck is LLM token volume on `/api/ai/parse-workloads`.
