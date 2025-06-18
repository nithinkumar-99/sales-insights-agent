# Feature Specification: Urgent Follow-up Detection - Sales Insights Agent

## 1. Functional Goal
Identify emails needing urgent user follow-up...


### Quality Thresholds & Deduplication

* Discard leads with `confidence_score_is_lead < 0.25`.  
* Ignore duplicate leads where `contact_email` already exists for the same company in the past 60 days.  
* Urgent follow‑ups require `urgency_score >= 4`.
