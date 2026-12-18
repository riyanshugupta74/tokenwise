# TokenWise — LLM Cost Optimizer

A zero-login B2B SaaS platform that helps engineering and finance teams analyze LLM API workloads, compare verified provider pricing, and uncover deterministic cost-reduction opportunities across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq**.

---

## Table of Contents
1. [Problem & Solution](#problem--solution)
2. [Core Features](#core-features)
3. [Technology Stack](#technology-stack)
4. [Quick Start](#quick-start)
5. [Environment Variables](#environment-variables)
6. [API Endpoints](#api-endpoints)
7. [Documentation Index](#documentation-index)
8. [Live Deployment & Media](#live-deployment--media)

---

## Problem & Solution
Teams building on LLM APIs often default to expensive frontier models for every task—including simple classification, extraction, and summarization—while missing prompt caching and batch processing discounts. **TokenWise** lets users describe workloads in plain English or enter them manually, then computes a reproducible monthly and annual savings breakdown without double-counting levers.

## Core Features
- **Workload Analyzer (`/analyze`)**: Multi-provider workload editor with plain-English labels, collapsible advanced optimization settings, multimodal filtering, `localStorage` persistence, and smart duplicate detection/merge.
- **Plain-English AI Intake (`POST /api/ai/parse-workloads`)**: Uses Google Gemini with strict Zod schema validation, `AI-inferred` badges, and manual fallback.
- **Deterministic Cost Engine (`src/utils/costEngine.ts`)**: Sequential optimization (Model Downgrade → Prompt Caching → Batch Processing → 20% Committed Capacity scenario) with zero double-counting.
- **Results Dashboard (`/results`)**: Headline KPIs, per-line breakdown, top model alternatives, Recharts visualization, `< $50/mo` honest notice, and `>$1,000/mo` Meterline callout.
- **Model Comparison (`/compare-models`)**: Side-by-side capability, context window, multimodal pricing, and trade-off comparison with official provider links.
- **AI Model Advisor (`/advisor`)**: Dedicated natural-language advisor with **Quality-First** and **Cost-Performance** modes.
- **Lead Capture & CSV Email (`POST /api/leads`)**: Stores leads in Supabase PostgreSQL (RLS-protected) and emails a `.csv` optimization report via Resend.
- **Shareable Public Reports (`/report/:id`)**: Anonymized public URLs stripping all PII (`PublicReportData`).

## Technology Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Recharts, Lucide React |
| **Backend** | Node HTTP / Vercel Serverless (`api/ai/parse-workloads.ts`, `api/ai/advise-models.ts`, `api/leads.ts`) |
| **AI & Validation** | Google Gemini (`@google/genai`), Zod |
| **Database & Email** | Supabase PostgreSQL (RLS), Resend |
| **CI/CD & Quality** | `oxlint`, `tsc -b`, `node:test` (31 tests), GitHub Actions (`.github/workflows/ci.yml`) |

## Quick Start

```bash
npm install
cp .env.example .env
npm start   # Starts API server on http://localhost:3000 (loads .env)
npm run dev # Starts Vite frontend on http://localhost:5173 (proxies /api to :3000)
```

### Verification Commands
```bash
npm run lint        # oxlint (0 warnings, 0 errors)
npm run type-check  # tsc -b
npm run test        # 31 unit & security tests
npm run build       # Production Vite build
```

## Environment Variables
| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Client | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Client | Supabase publishable/anon key |
| `VITE_API_URL` | Client (optional) | External API base URL if backend is hosted separately |
| `GEMINI_API_KEY` | Server-only | Google Gemini API key for `/api/ai/parse-workloads` |
| `SUPABASE_URL` | Server-only | Supabase URL for `/api/leads` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase secret key for `/api/leads` |
| `RESEND_API_KEY` | Server-only | Resend API key for confirmation emails |
| `EMAIL_FROM` | Server-only | Verified sender email address |

## API Endpoints
- **`POST /api/ai/parse-workloads`**: Extracts structured workloads from plain English (max 10,000 chars, Zod-validated, 15 req/min/IP rate limit, $5/day spend cap).
- **`POST /api/ai/advise-models`**: Analyzes natural-language requirements and ranks eligible models in `quality` or `cost` mode.
- **`POST /api/leads`**: Validates lead submissions with Zod, inserts into Supabase `leads`, and sends a confirmation email with `.csv` attachment via Resend.

## Documentation Index
- **Engineering**: [ARCHITECTURE.md](ARCHITECTURE.md) · [DATABASE.md](DATABASE.md) · [SECURITY.md](SECURITY.md) · [TESTS.md](TESTS.md) · [PERFORMANCE.md](PERFORMANCE.md)
- **AI & Pricing**: [PRICING_SOURCES.md](PRICING_SOURCES.md) · [MODEL_TIERS.md](MODEL_TIERS.md) · [PROMPTS.md](PROMPTS.md)
- **Assignment & Product**: [BUILD_LOG.md](BUILD_LOG.md) · [RETRO.md](RETRO.md) · [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) · [METRICS.md](METRICS.md)

## Live Deployment & Media
- **Live URL**: *Add your verified Vercel/Render URL here*
- **Screenshots**: *Pending capture* (`docs/screenshots/landing.png`, `docs/screenshots/analyzer.png`, `docs/screenshots/results.png`)
- **Demo Video**: *Pending recording*
