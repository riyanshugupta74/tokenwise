# TokenWise — Unit Economics (Illustrative Assumptions)

> **Disclaimer**: All figures below are **hypothetical planning assumptions**, not actual revenue or measured costs.

## Pricing Model (Proposed)
- **Free Tier**: Unlimited manual & AI-assisted workload analyses, deterministic cost reports, and public report sharing.
- **Pro Tier ($49/month — Assumed)**: Saved workload history, price-drop alerts, and multi-team exports.
- **Enterprise / Advisory ($299+/month — Assumed)**: Custom rate-card modeling and committed-capacity optimization.

## Monthly Infrastructure & Variable Cost Assumptions (MVP)

| Cost Category | Assumed Monthly Cost | Notes |
| :--- | :---: | :--- |
| **Hosting (Vercel)** | $0 – $20 | Free/Pro tier for static SPA + serverless functions |
| **Database (Supabase)** | $0 – $25 | Free/Pro tier for PostgreSQL + RLS |
| **Email Delivery (Resend)** | $0 – $20 | Free tier covers up to 3,000 emails/month |
| **AI API (Gemini 2.0 Flash)** | $0 – $150 | Hard-capped at **$5.00/day** server-side (`api/ai/parse-workloads.ts`) |
| **Total Fixed + Variable** | **$0 – $215 / mo** | Scales linearly with AI intake volume |

## Impact of the $5/Day AI API Budget
- At an estimated ~$0.001 per `gemini-2.0-flash` extraction request, a **$5.00/day** cap supports up to **~5,000 AI-assisted extractions per day** (~150,000/month) while guaranteeing maximum AI spend never exceeds **$150/month**.
- If the daily cap is reached, `/analyze` gracefully falls back to manual workload entry.

## Unit Economics Assumptions (Pro Tier)
- **Assumed ARPU**: $49 / month
- **Assumed Gross Margin**: ~85% (after variable AI, DB, and email costs per active account)
- **Assumed CAC (Organic/Developer-Led)**: $50 – $120
- **Assumed LTV (12-month retention)**: $49 × 12 × 0.85 ≈ **$500**
- **Assumed LTV:CAC Ratio**: ~4.2:1 to 10:1 (hypothesis to be validated)

## Break-Even & Sensitivity
- At **$215/month** total infrastructure cost and **$49/month** Pro ARPU, TokenWise breaks even at **~5 paying Pro customers**.
- **Key Risks**: Higher-than-expected AI intake abuse (mitigated by rate limiting + $5/day cap) or lower-than-expected free-to-paid conversion.
