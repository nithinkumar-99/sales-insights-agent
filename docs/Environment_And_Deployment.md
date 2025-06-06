# Environment and Deployment Notes - Sales Insights Agent

## 1. Required Environment Variables (Backend Server)
* `DATABASE_URL`: Supabase connection string...

### Google / Gemini

| Variable | Purpose | Example |
|----------|---------|---------|
| `GEMINI_MODEL` | (Optional) override default model id | `gemini-2.0-flash` |

If unset, backend uses the same preview model as default.

### Secrets Management

* Store all secrets in **HashiCorp Vault** or **AWS Parameter Store**; runtime loaded via sidecar agent.  
* CI pipelines inject non‑prod secrets via temporary GitHub OIDC‑backed tokens.
