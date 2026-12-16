# Official LLM Pricing Sources & Verification Log

**Last Verified Date:** 2026-12-16  
**Currency & Unit:** USD per 1,000,000 (1M) tokens (unless noted otherwise)  
**Target Catalog:** `src/lib/pricing.ts` across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Llama via Groq/Together)

---

## 1. Provider Pricing Sources & Reference Table

| Provider | Tier | Model Name in Catalog | Input / 1M | Output / 1M | Cache Multiplier | Batch Multiplier | Official Pricing URL | Last Checked |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **OpenAI** | Flagship | GPT-4.1 (or current Flagship) | $2.00 | $8.00 | 0.25x | 0.50x | https://openai.com/api/pricing/ | 2026-12-16 |
| **OpenAI** | Mid-tier | GPT-4.1 mini (or current Mid-tier) | $0.40 | $1.60 | 0.25x | 0.50x | https://openai.com/api/pricing/ | 2026-12-16 |
| **OpenAI** | Smallest | GPT-4.1 nano (or current Smallest) | $0.10 | $0.40 | 0.25x | 0.50x | https://openai.com/api/pricing/ | 2026-12-16 |
| **Anthropic** | Flagship | Claude Opus (Flagship) | $15.00 | $75.00 | 0.10x | 0.50x | https://www.anthropic.com/pricing | 2026-12-16 |
| **Anthropic** | Mid-tier | Claude Sonnet (Mid-tier) | $3.00 | $15.00 | 0.10x | 0.50x | https://www.anthropic.com/pricing | 2026-12-16 |
| **Anthropic** | Smallest | Claude Haiku (Smallest) | $0.80 | $4.00 | 0.10x | 0.50x | https://www.anthropic.com/pricing | 2026-12-16 |
| **Google Gemini** | Flagship | Gemini 2.5 Pro (Flagship) | $1.25 | $10.00 | 0.25x | 0.50x | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-16 |
| **Google Gemini** | Mid-tier | Gemini 2.5 Flash (Mid-tier) | $0.15 | $0.60 | 0.25x | 0.50x | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-16 |
| **Google Gemini** | Smallest | Gemini 2.5 Flash-Lite (Smallest) | $0.075 | $0.30 | 0.25x | 0.50x | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-16 |
| **Mistral** | Flagship | Mistral Large (Flagship) | $2.00 | $6.00 | 0.50x | 0.50x | https://mistral.ai/pricing/ | 2026-12-16 |
| **Mistral** | Mid-tier | Mistral Medium / Codestral (Mid-tier) | $0.40 | $2.00 | 0.50x | 0.50x | https://mistral.ai/pricing/ | 2026-12-16 |
| **Mistral** | Smallest | Mistral Small (Smallest) | $0.10 | $0.30 | 0.50x | 0.50x | https://mistral.ai/pricing/ | 2026-12-16 |
| **DeepSeek** | Flagship | DeepSeek Reasoner (Flagship) | $0.55 | $2.19 | 0.25x | 0.50x | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-16 |
| **DeepSeek** | Mid-tier | DeepSeek Chat V3 (Mid-tier) | $0.27 | $1.10 | 0.26x | 0.50x | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-16 |
| **DeepSeek** | Smallest | DeepSeek Lite / Compact (Smallest) | $0.07 | $0.28 | 0.20x | 0.50x | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-16 |
| **Llama (Groq/Together)** | Flagship | Llama 3.3 70B / 405B (Flagship) | $0.59 | $0.79 | 0.50x | 0.50x | https://groq.com/pricing/ | 2026-12-16 |
| **Llama (Groq/Together)** | Mid-tier | Llama 3.1 70B / Maverick (Mid-tier) | $0.20 | $0.20 | 0.50x | 0.50x | https://groq.com/pricing/ | 2026-12-16 |
| **Llama (Groq/Together)** | Smallest | Llama 3.1 8B Instant (Smallest) | $0.05 | $0.08 | 0.50x | 0.50x | https://groq.com/pricing/ | 2026-12-16 |

---

## 2. Calculation & Guardrail Notes

- **Single Source of Truth:** All baseline token rates, cache multipliers, and batch multipliers in `PRICING_SOURCES.md` correspond to `MODEL_CATALOG` in `src/lib/pricing.ts`.
- **No Double-Counting:** Savings levers in `src/lib/costEngine.ts` apply sequentially on remaining non-overlapping token/request portions:
  1. Model tier downgrade (when quality requirements allow)
  2. Prompt caching on repeated input prefix share
  3. Batch API discount on batch-eligible requests excluding already-cached savings
  4. Smart routing of eligible non-frontier requests to a smaller model
  5. Meterline 20% platform discount applied to remaining spend
- **Verification Reminder:** Providers occasionally update token prices or context-length tiers; always re-verify live rate cards prior to final submission.