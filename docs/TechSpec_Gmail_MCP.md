# Technical Specification: Gmail Integration (Model-Context-Protocol) - Sales Insights Agent

## 1. Overview

Gmail integration will use OAuth 2.0 for authentication. A Model‑Context‑Protocol (MCP) layer on the **Backend Application Server** provides *structured* access to Gmail data and actions for both internal logic and the LLM.  
The backend therefore acts as the MCP *server / tool‑provider*.

## 2. MCP Solution Specification

| Area | Decision |
|------|----------|
| **Implementation** | Custom, strongly‑typed MCP interface inside the backend repo                                                  |
| **Data Models**    | Primary schema → `EmailContextModel` (see §4)                                                                  |
| **Context Builder**| Backend augments raw Gmail data with user profile & thread summary before LLM invocation                       |
| **Service Surface**| Internal async functions (prefixed `_mcp_*`) that encapsulate Gmail REST, transformation & error‑handling     |

## 3. Gmail Authentication Flow (OAuth 2.0)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant BE as Backend
    participant GOOG as Google OAuth
    FE->>BE: GET /api/auth/google/initiate
    BE->>FE: 302 GoogleAuthURL
    FE->>GOOG: User grants consent
    GOOG->>BE: Redirect ?code=auth_code
    BE->>GOOG: POST /token (auth_code)
    GOOG-->>BE: access_token + refresh_token
    BE->>BE: AES‑256‑GCM encrypt & store in Supabase
    BE-->>FE: 200 /auth/success
```

* **Minimum scope:** `gmail.readonly`  
* **Encryption:** `ENCRYPTION_KEY_GMAIL_TOKENS` (32‑byte hex) using AES‑256‑GCM  
* **Refresh logic:** Automatic on 401/expired tokens

## 4. MCP Data Model — `EmailContextModel`

```json
{
  "type": "object",
  "properties": {
    "gmail_message_id": { "type": "string" },
    "gmail_thread_id":  { "type": "string" },
    "subject":          { "type": "string", "nullable": true },
    "from_address":     { "type": "string", "format": "email" },
    "from_name":        { "type": "string", "nullable": true },
    "to_addresses":     { "type": "array", "items": { "type": "string", "format": "email" } },
    "cc_addresses":     { "type": "array", "items": { "type": "string", "format": "email" }, "nullable": true },
    "date_received_iso":{ "type": "string", "format": "date-time" },
    "body_text_plain":  { "type": "string", "description": "Cleaned plain‑text body." },
    "attachments_summary": {
      "type": "array",
      "items": { "type": "object", "properties": {
          "filename":   { "type": "string" },
          "mime_type":  { "type": "string" },
          "size_bytes": { "type": "integer" }
      }},
      "nullable": true
    },
    "user_profile_context": {
      "type": "object",
      "properties": {
        "user_email":        { "type": "string" },
        "user_name":         { "type": "string" },
        "user_key_contacts": { "type": "array", "items": { "type": "string" } }
      }
    },
    "thread_context_summary": {
      "type": "string",
      "nullable": true,
      "description": "Optional LLM‑generated summary of prior thread messages."
    }
  },
  "required": ["gmail_message_id", "from_address", "date_received_iso", "body_text_plain"]
}
```

## 5. MCP Gmail Service Interface (Internal Backend Functions)

```ts
_mcp_fetch_emails(
  user_id: string,
  params?: { count?: number; unread_only?: boolean; since_date?: string }
): Promise<EmailContextModel[]>

_mcp_get_email_details(
  user_id: string,
  gmail_message_id: string
): Promise<EmailContextModel | null>

_mcp_search_emails(
  user_id: string,
  gmail_query_string: string,
  max_results?: number /* default 5 */
): Promise<EmailContextModel[]>

_mcp_get_thread_emails(
  user_id: string,
  gmail_thread_id: string,
  max_emails?: number /* default 10 */
): Promise<EmailContextModel[]>
```

All helpers:

* encrypt/decrypt Gmail tokens internally  
* automatically refresh access tokens when a 401 is encountered  
* map Gmail REST → `EmailContextModel` in a single place (DRY)

## 6. MCP Interaction Protocol for LLM Tasks (Backend)

1. **Trigger** — e.g. new email ingested.  
2. **Data Prep** — call an `_mcp_*` function → obtain one or many `EmailContextModel` objects.  
3. **Prompt Build** — embed the JSON (stringified) into Gemini prompt; specify deterministic JSON response schema.  
4. **LLM Call** — POST to Gemini `generateContent`.  
5. **Parse & Persist** — validate JSON, store into `insights`.  

## 7. Robust Error Handling

| Category | Strategy |
|----------|----------|
| **Token expiry** | Automatic refresh; on refresh failure mark Gmail connection `needs_reauth` and emit frontend event |
| **HTTP 5xx / 429** | Exponential back‑off (max 3 retries) + jitter |
| **HTTP 4xx (non‑token)** | Log + surface “action failed” to caller |
| **Mapping / parsing** | Validate with AJV; if invalid → log & drop email, continue pipeline |
| **Rate limits** | Batch fetches limited to 90 % of user quota; overflow queued via job runner |

This spec is now **LLM‑ready, rate‑limit aware, and fully aligned with the internal service naming conventions** used elsewhere in the project.


### Push Notifications & Incremental Sync

* Use Gmail **`watch`** endpoint to register a Pub/Sub topic, receiving push notifications on mailbox changes.  
* Store the `historyId` from each sync; subsequent fetches call `users.history.list` to pull only deltas.  
* Fallback to polling every 15 min if watch channel expires or Pub/Sub fails.
