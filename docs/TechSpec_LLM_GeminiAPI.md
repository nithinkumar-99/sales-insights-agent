# Technical Specification: LLM Integration (Google Gemini API - REST) - Sales Insights Agent

## 1. Overview
Google's Gemini API (via REST) is used for NLP tasks...


## 6. Cost & Guard‑rails

| Setting | Value | Rationale |
|---------|-------|-----------|
| **maxOutputTokens** | 512 | caps response size & cost |
| **temperature** | 0.2 | deterministic JSON |
| **topP** | 0.95 | avoid degenerate outputs |
| **Daily budget** | 60 USD per workspace | Alert at 80 % |
| **Fallback** | If Gemini returns 5xx/`safety` block twice, route to PaLM‑2 or local MiniLM model to maintain UX |
