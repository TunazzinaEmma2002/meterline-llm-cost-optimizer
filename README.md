# Meterline — LLM Cost Optimizer

Estimate and optimize monthly API spend across LLM providers with local workload persistence and a 5-step savings breakdown.

## Features
- **Multi-Provider Catalog:** Supports OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Llama (Groq/Together) tiers.
- **Workload Editor & Local Persistence:** Add, edit, or remove workloads (`name`, `provider`, `model`, `taskType`, `qualityRequirement`, `monthlyRequests`, `avgInputTokens`, `avgOutputTokens`, `Cache %`, and `Batch %`) saved in browser `localStorage` (`meterline_workloads_v2`).
- **5-Step Savings Breakdown:** Calculates step-by-step spend from base cost through **Model Downgrade**, **Prompt Caching**, **Batch Processing**, **Smart Routing**, and **Meterline (-20%)** discount.
- **Unit Test Suite:** Automated Node assertion tests for cost calculation edge cases and non-overlapping discounts.

## Getting Started

```bash
npm install
npm run dev