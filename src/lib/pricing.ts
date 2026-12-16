export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "llama";

export type ModelTier = "flagship" | "mid-tier" | "smallest";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface ModelSpec {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  /** USD per 1 million input tokens */
  inputPer1M: number;
  /** USD per 1 million output tokens */
  outputPer1M: number;
  /** Multiplier applied to cached input tokens (e.g. 0.5 = 50% of base input price) */
  cachedInputMultiplier: number;
  /** Multiplier applied to batch requests (e.g. 0.5 = 50% discount) */
  batchMultiplier: number;
  sourceUrl: string;
  lastChecked: string;
}

export const MODEL_CATALOG: ModelSpec[] = [
  // OpenAI
  {
    id: "openai-flagship",
    name: "GPT-4.1 (or current Flagship)",
    provider: "openai",
    tier: "flagship",
    inputPer1M: 2.0,
    outputPer1M: 8.0,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "openai-mid",
    name: "GPT-4.1 mini (or current Mid-tier)",
    provider: "openai",
    tier: "mid-tier",
    inputPer1M: 0.4,
    outputPer1M: 1.6,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "openai-small",
    name: "GPT-4.1 nano (or current Smallest)",
    provider: "openai",
    tier: "smallest",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://openai.com/api/pricing/",
    lastChecked: "2026-12-16",
  },

  // Anthropic
  {
    id: "anthropic-flagship",
    name: "Claude Opus (Flagship)",
    provider: "anthropic",
    tier: "flagship",
    inputPer1M: 15.0,
    outputPer1M: 75.0,
    cachedInputMultiplier: 0.1,
    batchMultiplier: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "anthropic-mid",
    name: "Claude Sonnet (Mid-tier)",
    provider: "anthropic",
    tier: "mid-tier",
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cachedInputMultiplier: 0.1,
    batchMultiplier: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "anthropic-small",
    name: "Claude Haiku (Smallest)",
    provider: "anthropic",
    tier: "smallest",
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cachedInputMultiplier: 0.1,
    batchMultiplier: 0.5,
    sourceUrl: "https://www.anthropic.com/pricing",
    lastChecked: "2026-12-16",
  },

  // Google Gemini
  {
    id: "google-flagship",
    name: "Gemini 2.5 Pro (Flagship)",
    provider: "google",
    tier: "flagship",
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "google-mid",
    name: "Gemini 2.5 Flash (Mid-tier)",
    provider: "google",
    tier: "mid-tier",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "google-small",
    name: "Gemini 2.5 Flash-Lite (Smallest)",
    provider: "google",
    tier: "smallest",
    inputPer1M: 0.075,
    outputPer1M: 0.3,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    lastChecked: "2026-12-16",
  },

  // Mistral
  {
    id: "mistral-flagship",
    name: "Mistral Large (Flagship)",
    provider: "mistral",
    tier: "flagship",
    inputPer1M: 2.0,
    outputPer1M: 6.0,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://mistral.ai/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "mistral-mid",
    name: "Mistral Medium / Codestral (Mid-tier)",
    provider: "mistral",
    tier: "mid-tier",
    inputPer1M: 0.4,
    outputPer1M: 2.0,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://mistral.ai/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "mistral-small",
    name: "Mistral Small (Smallest)",
    provider: "mistral",
    tier: "smallest",
    inputPer1M: 0.1,
    outputPer1M: 0.3,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://mistral.ai/pricing/",
    lastChecked: "2026-12-16",
  },

  // DeepSeek
  {
    id: "deepseek-flagship",
    name: "DeepSeek Reasoner (Flagship)",
    provider: "deepseek",
    tier: "flagship",
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cachedInputMultiplier: 0.25,
    batchMultiplier: 0.5,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "deepseek-mid",
    name: "DeepSeek Chat V3 (Mid-tier)",
    provider: "deepseek",
    tier: "mid-tier",
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cachedInputMultiplier: 0.26,
    batchMultiplier: 0.5,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastChecked: "2026-12-16",
  },
  {
    id: "deepseek-small",
    name: "DeepSeek Lite / Compact (Smallest)",
    provider: "deepseek",
    tier: "smallest",
    inputPer1M: 0.07,
    outputPer1M: 0.28,
    cachedInputMultiplier: 0.2,
    batchMultiplier: 0.5,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    lastChecked: "2026-12-16",
  },

  // Open-weight Llama (e.g., Groq / Together)
  {
    id: "llama-flagship",
    name: "Llama 3.3 70B / 405B (Flagship)",
    provider: "llama",
    tier: "flagship",
    inputPer1M: 0.59,
    outputPer1M: 0.79,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://groq.com/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "llama-mid",
    name: "Llama 3.1 70B / Maverick (Mid-tier)",
    provider: "llama",
    tier: "mid-tier",
    inputPer1M: 0.2,
    outputPer1M: 0.2,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://groq.com/pricing/",
    lastChecked: "2026-12-16",
  },
  {
    id: "llama-small",
    name: "Llama 3.1 8B Instant (Smallest)",
    provider: "llama",
    tier: "smallest",
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    cachedInputMultiplier: 0.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://groq.com/pricing/",
    lastChecked: "2026-12-16",
  },
];