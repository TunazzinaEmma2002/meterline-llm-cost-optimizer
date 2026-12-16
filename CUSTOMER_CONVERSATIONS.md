# Customer Conversations & User Research

This document captures real developer and builder conversations conducted while validating **Meterline** (LLM Cost Optimizer) for the Credex assignment.

---

## Conversation 1 — Independent Developer (`@faysalbyte`)
- **Date:** 2026-12-16
- **Channel:** WhatsApp (Async Voice Note)
- **Builder Profile:** Independent developer building an AI-assisted voice and text-to-speech (TTS) application.
- **Current LLM / API Setup & Spend:**
  - Operates strictly on free-tier API accounts (`$0/month` direct spend).
  - Maintains roughly **15 separate API accounts** to stay within free usage caps.
  - Uses browser default text-to-speech/voice features rather than paid natural-sounding voice APIs to avoid recurring billing.
- **Key Pain Points & Constraints:**
  - **Concurrency bottleneck:** Free-tier rate limits cap simultaneous usage at roughly **5 concurrent users**, whereas scaling to 40–50+ concurrent users requires upgrading to paid plans.
  - **Account management overhead:** Rotating and managing ~15 separate free accounts adds operational friction and limits production readiness.
  - **Lack of pre-upgrade cost visibility:** Has not used dedicated cost-forecasting tools before, making the jump from `$0` free tiers to paid production feel risky and unpredictable.
- **Product Takeaway for Meterline:**
  - Early-stage builders delay moving to paid APIs because scaling costs feel opaque. Showing exact per-workload unit costs, cheaper model downgrade options, and discounted credit rates helps builders calculate the exact breakeven point before leaving free tiers.

---

## Conversation 2 — [Pending Follow-Up]
- **Date:** 2026-12-__
- **Channel:** [LinkedIn / WhatsApp / Discord]
- **Builder Profile:** [Role / Project type]
- **Current LLM / API Setup & Spend:**
  - [Providers used & estimated monthly spend]
- **Key Pain Points & Constraints:**
  - [Main challenge with pricing, rate limits, or model selection]
- **Product Takeaway for Meterline:**
  - [How this informs the optimizer]

---

## Conversation 3 — [Pending Follow-Up]
- **Date:** 2026-12-__
- **Channel:** [LinkedIn / WhatsApp / Discord]
- **Builder Profile:** [Role / Project type]
- **Current LLM / API Setup & Spend:**
  - [Providers used & estimated monthly spend]
- **Key Pain Points & Constraints:**
  - [Main challenge with pricing, rate limits, or model selection]
- **Product Takeaway for Meterline:**
  - [How this informs the optimizer]

---

## Cross-Conversation Patterns (Updated as Interviews Complete)
1. **Free-tier ceiling vs. paid anxiety:** Builders rely on workarounds (multiple free accounts, browser defaults) until concurrency or quality demands force a paid upgrade.
2. **Need for predictable unit economics:** Before committing budget, developers want transparent cost-per-workload estimates and clear savings levers (model downgrades, caching, and discounted credits).
