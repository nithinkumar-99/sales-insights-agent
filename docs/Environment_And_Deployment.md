# Environment and Deployment Notes - Sales Insights Agent

## 1. Required Environment Variables (Backend Server)
* `DATABASE_URL`: Supabase connection string...


### Secrets Management

* Store all secrets in **HashiCorp Vault** or **AWS Parameter Store**; runtime loaded via sidecar agent.  
* CI pipelines inject non‑prod secrets via temporary GitHub OIDC‑backed tokens.
