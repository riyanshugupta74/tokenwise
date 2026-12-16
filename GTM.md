# TokenWise — Go-to-Market Strategy

## Target Customers & Ideal Customer Profile (ICP)
TokenWise targets **AI-native startups, SaaS engineering teams, and technical founders** spending **$1,000 to $50,000+ per month** on LLM APIs (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq).
- **Primary Buyer**: VP of Engineering, CTO, or Head of AI/ML.
- **Primary User**: Staff/Senior Software Engineer or FinOps lead managing prompt pipelines.

## Customer Pain Points
1. **Unpredictable AI Bills**: Teams default to frontier models (e.g., GPT-4o, Claude 3.5 Sonnet) for all tasks, including simple classification or extraction.
2. **Underutilized Cost Levers**: Teams rarely quantify savings from prompt caching on repeated system prompts or 50% batch API discounts on offline jobs.
3. **Opaque Pricing Comparisons**: Comparing token rates and quality tiers across 6+ providers manually in spreadsheets is slow and error-prone.

## Market Positioning & Alternatives
- **Positioning**: A fast, zero-SDK-integration LLM cost analyzer that models savings across model right-sizing, prompt caching, batch processing, and committed capacity in under 60 seconds.
- **Alternatives**: Manual spreadsheets, provider billing dashboards (single-vendor only), or heavy observability proxies (Helicone, Langfuse) that require SDK changes.

## Acquisition Channels & Initial Launch Strategy
1. **Developer-Led Launch**: Launch on Hacker News (Show HN), Product Hunt, and AI engineering communities (r/LocalLLaMA, AI Twitter/X) with a free, no-signup workload analyzer.
2. **Content & SEO**: Publish transparent provider pricing comparisons (`PRICING_SOURCES.md`) and task-tier guides (`MODEL_TIERS.md`).
3. **Shareable Public Reports**: Every `/report/:id` URL acts as a viral artifact—engineers share anonymized savings breakdowns with finance and leadership.

## Conversion Funnel & First 100 Customers Plan
1. **Top of Funnel**: Free Workload Analyzer (`/analyze`) with plain-English AI intake.
2. **Activation**: User generates a deterministic Cost Optimization Report (`/results`).
3. **Lead Capture**: User submits work email (`POST /api/leads`) for a tailored optimization plan.
4. **First 100 Customers Hypothesis**:
   - Weeks 1–4: 2,000+ analyzer visits from Show HN & technical blog posts → 400 completed analyses → 60–80 email leads → 10–15 design-partner conversations.
   - Weeks 5–12: Convert high-spend teams ($5k+/mo) to paid monitoring or committed-capacity advisory.

## Success Metrics
Tracked via [METRICS.md](METRICS.md): Analyzer completion rate, Lead conversion rate, and Monthly Active Users.
