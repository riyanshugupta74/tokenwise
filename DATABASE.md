# TokenWise Database Architecture (Supabase PostgreSQL)

## 1. Schema Overview

All tables are defined in [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql):

- **`workloads`**: Stores user-configured LLM workloads (`id`, `name`, `provider`, `model`, `monthly_requests`, `input_tokens`, `output_tokens`, `task_type`, `quality_requirement`, `repeated_prefix_share`, `batch_eligible_share`, `created_at`).
- **`reports`**: Stores shareable cost optimization reports (`id`, `public_report_data` JSONB, `current_monthly_cost`, `optimized_monthly_cost`, `monthly_savings`, `annual_savings`, `created_at`).
- **`leads`**: Stores lead capture submissions (`id`, `email`, `company_name`, `role`, `monthly_spend_range`, `report_id` FK -> `reports.id`, `created_at`).
- **`pricing_models`**: Stores verified provider rate cards (`id`, `provider`, `model_name`, `input_price_per_million`, `output_price_per_million`, `cached_input_price`, `pricing_source_url`, `last_verified_at`).

## 2. Row Level Security (RLS) & Privacy Design

RLS is enabled on **every** table:
- **`leads`**: `INSERT` only from the public lead form. **Public `SELECT`, `UPDATE`, and `DELETE` are never allowed.**
- **`reports`**: `SELECT` and `INSERT` are allowed for public report sharing, and `public_report_data` strictly uses the `PublicReportData` type, which excludes all PII (no emails, company names, or roles).
- **`pricing_models`**: Public `SELECT` only (read-only reference data).
- **`workloads`**: Currently allows anonymous `SELECT`/`INSERT` for the unauthenticated MVP. When Supabase Auth is enabled, add a `user_id uuid references auth.users(id)` column and restrict policies to `auth.uid() = user_id`.

## 3. Environment Variables

Copy `.env.example` to `.env` and populate:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

Never commit `.env` or service-role keys to version control.

## 4. Setup Instructions

1. Create a new Supabase project.
2. Run [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.
4. Restart the Vite dev server (`npm run dev`). If env vars are not set, the app gracefully falls back to `localStorage`.

## 5. Server-Side Lead Storage & Resend Email Integration

- `POST /api/leads` (`api/leads.ts`) uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server to insert into `leads` (which has no public `SELECT` RLS policy).
- Confirmation emails are sent via **Resend** (`RESEND_API_KEY`, `EMAIL_FROM`) **only after** the lead row is successfully persisted.
- If email delivery fails, the saved lead is preserved and `emailSent: false` is returned without creating duplicate leads.
- Domain verification in Resend is required before sending from a custom `EMAIL_FROM` address in production.
