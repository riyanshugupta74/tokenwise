# TokenWise Model Tiers

Model tiers determine which alternative models can be recommended for a given workload's `qualityRequirement` (`Basic`, `Balanced`, `High`).

## Tier Definitions

### 1. Frontier (`High` / `Must Stay Frontier`)
- **Models**: GPT-4o, Claude 3.5 Sonnet, Gemini 2.0 Pro, Mistral Large
- **Suitable Task Types**: Complex Code Generation, multi-step reasoning, nuanced Chat, high-stakes analysis.
- **Quality Considerations**: Required when `qualityRequirement` is `High`. The engine will never downgrade a `High` workload to a `Balanced` or `Fast / Economy` model.

### 2. Balanced (`Balanced` / `Good Enough Is Fine`)
- **Models**: Claude 3.5 Haiku, DeepSeek V3, Llama 3.3 70B (Groq), Hosted 70B/72B
- **Suitable Task Types**: General Chat, Summarization, RAG/Q&A, moderate Code Generation.
- **Quality Considerations**: Suitable when `qualityRequirement` is `Balanced` or `Basic`. Offers strong reasoning-to-cost ratios.

### 3. Fast / Economy (`Basic` / `Cheapest That Works`)
- **Models**: GPT-4o mini, Gemini 2.0 Flash, Mistral Small
- **Suitable Task Types**: Classification, Extraction, high-volume Summarization, simple Chat.
- **Quality Considerations**: Recommended only when `qualityRequirement` is `Basic` (or `Cheapest That Works`).

## Supporting Documentation
- OpenAI Models: https://platform.openai.com/docs/models
- Anthropic Claude Models: https://docs.anthropic.com/en/docs/about-claude/models
- Google Gemini Models: https://ai.google.dev/gemini-api/docs/models
- Mistral Models: https://docs.mistral.ai/getting-started/models/models_overview/
- DeepSeek API Docs: https://api-docs.deepseek.com/
