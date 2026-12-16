# TokenWise Pricing Sources

All prices are in **USD per 1 million tokens**. Self-hosted / open-weight models without a fixed API rate card are marked `Pricing Unavailable` rather than guessed.

| Provider | Model | Input ($/1M) | Output ($/1M) | Cached Input ($/1M) | Batch Discount | Official Pricing URL | Verified Date |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| OpenAI | GPT-4o | $2.50 | $10.00 | $1.25 | 50% | https://openai.com/api/pricing/ | 2026-12-16 |
| OpenAI | GPT-4o mini | $0.15 | $0.60 | $0.075 | 50% | https://openai.com/api/pricing/ | 2026-12-16 |
| Anthropic | Claude 3.5 Sonnet | $3.00 | $15.00 | $0.30 | 50% | https://www.anthropic.com/pricing | 2026-12-16 |
| Anthropic | Claude 3.5 Haiku | $0.80 | $4.00 | $0.08 | 50% | https://www.anthropic.com/pricing | 2026-12-16 |
| Google Gemini | Gemini 2.0 Pro | $1.25 | $5.00 | $0.3125 | 50% | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-16 |
| Google Gemini | Gemini 2.0 Flash | $0.10 | $0.40 | $0.025 | 50% | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-16 |
| Mistral | Mistral Large | $2.00 | $6.00 | N/A | 50% | https://mistral.ai/technology/#pricing | 2026-12-16 |
| Mistral | Mistral Small | $0.20 | $0.60 | N/A | 50% | https://mistral.ai/technology/#pricing | 2026-12-16 |
| DeepSeek | DeepSeek V3 | $0.27 | $1.10 | $0.07 | N/A | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-16 |
| Groq | Llama 3.3 70B (Groq) | $0.59 | $0.79 | N/A | N/A | https://groq.com/pricing/ | 2026-12-16 |
| Hosted Open-Weight | Llama 3.1 70B (Self-Hosted) | Unavailable | Unavailable | N/A | N/A | Depends on GPU cluster & utilization | 2026-12-16 |
| Hosted Open-Weight | Qwen 2.5 72B (Hosted) | Unavailable | Unavailable | N/A | N/A | Depends on GPU cluster & utilization | 2026-12-16 |

## Pricing & Calculation Assumptions

1. **Sequential Optimization Order (No Double-Counting)**:
   - **Step 1 — Model Downgrade**: Compares current model cost against the lowest-cost compatible model for the workload's `qualityRequirement`.
   - **Step 2 — Prompt Caching**: Applied only to `repeatedPrefixPct` of input tokens on the post-downgrade model, using `cachedInputPricePer1M`. Those tokens are excluded from normal input token billing.
   - **Step 3 — Batch Processing**: Applied only to `batchEligiblePct` of the post-caching cost, using `batchDiscountPct`.
   - **Step 4 — Committed Capacity**: Shown as a separate 20% illustrative scenario on the post-batching optimized spend; never combined with other discounts in the main savings total.
