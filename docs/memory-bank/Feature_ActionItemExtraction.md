# Feature Specification: Action Item Extraction - Sales Insights Agent

## 1. Functional Goal
Identify actionable tasks for the user...


### Quality Thresholds & Deduplication

* Discard leads with `confidence_score_is_lead < 0.25`.  
* Ignore duplicate leads where `contact_email` already exists for the same company in the past 60 days.  
* Urgent follow‑ups require `urgency_score >= 4`.
