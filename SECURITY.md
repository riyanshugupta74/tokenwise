# TokenWise Security Architecture

## 1. Environment Variable Handling
- **Client-side (`VITE_*`)**: Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable key) are exposed to the Vite bundle.
- **Server-side only**: `GEMINI_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` are read exclusively in `/api/*` serverless handlers and are never bundled into `dist/`.
- `.env` and `.env.local` are excluded in `.gitignore`; `.env.example` contains no real credentials.

## 2. Supabase Row Level Security (RLS)
- RLS is enabled on all tables (`workloads`, `reports`, `leads`, `pricing_models`).
- **`leads`**: `INSERT` only via `POST /api/leads` using `SUPABASE_SERVICE_ROLE_KEY`; public `SELECT`/`UPDATE`/`DELETE` are blocked.
- **`workloads`**: Public `SELECT` removed in `002_security_hardening.sql` to prevent unauthorized reading of other users' workloads.
- **`reports`**: Public `SELECT` returns only `public_report_data` (`PublicReportData` type), which strictly excludes emails, company names, and roles.
- **`pricing_models`**: Public read-only (`SELECT`).

## 3. API & AI Cost Protection
- **Zod validation**: Both `POST /api/ai/parse-workloads` and `POST /api/leads` validate payloads with strict Zod schemas.
- **Body size limits**: `413 Payload Too Large` enforced for bodies >32KB (`/api/ai/parse-workloads`) and >16KB (`/api/leads`).
- **Rate limiting**: In-memory per-IP rate limiting (15 req/min for AI intake, 10 req/min for leads) + duplicate lead window (5 min).
- **AI spend & token caps**: 10,000-char input cap, `maxOutputTokens: 2048`, 15s timeout, and a $5.00/day server-side spend limit.
- **Email redaction**: Email addresses are stripped before sending text to Gemini.

## 4. HTTP Security Headers (`vercel.json`)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy` restricting scripts, styles, fonts, images, and Supabase connections.
- `Cache-Control: no-store` on `/api/*`.

## 5. Known Limitations
- In-memory rate limiting and daily AI spend tracking reset on serverless cold starts; for multi-instance production scale, back these counters with Redis or Supabase.
- `workloads` anonymous `INSERT` is permitted for the unauthenticated MVP; add `auth.uid() = user_id` when Supabase Auth is enabled.
