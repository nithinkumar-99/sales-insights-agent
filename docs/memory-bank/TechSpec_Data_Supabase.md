# Technical Specification: Data Layer (Supabase) - Sales Insights Agent

## 1. Overview

Supabase will serve as the primary persistent data store for the Sales Insights Agent. It will store user data, email content and metadata, extracted insights, LLM interaction logs, and application configuration. This specification outlines the schema, CRUD operations, indexing, and security considerations for Cursor's implementation.

## 2. Database Schema

**`users` Table:**
* `id` (UUID, Primary Key, Default: `uuid_generate_v4()`): Supabase Auth User ID. References `auth.users.id`.
* `email` (TEXT, Unique, Not Null): User's email address (should match `auth.users.email`).
* `full_name` (TEXT, Nullable): User's full name.
* `gmail_refresh_token` (TEXT, Nullable, Encrypted): Encrypted OAuth 2.0 refresh token for Gmail API access.
* `gmail_access_token` (TEXT, Nullable, Encrypted): Encrypted OAuth 2.0 access token (short-lived, managed by backend).
* `gmail_token_expiry` (TIMESTAMP WITH TIME ZONE, Nullable): Expiry timestamp for the access token.
* `created_at` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* `updated_at` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* _Justification_: Stores core user identity and sensitive Gmail API tokens. Encryption is mandatory for tokens. `id` links to Supabase's built-in auth.

**`emails` Table:**
* `id` (UUID, Primary Key, Default: `uuid_generate_v4()`): Internal unique ID for the email record.
* `user_id` (UUID, Foreign Key references `users.id` ON DELETE CASCADE, Not Null): Owning user.
* `gmail_message_id` (TEXT, Not Null): Unique message ID from Gmail.
* `gmail_thread_id` (TEXT, Not Null): Thread ID from Gmail.
* `subject` (TEXT, Nullable).
* `sender_email` (TEXT, Nullable).
* `sender_name` (TEXT, Nullable).
* `recipient_emails` (TEXT[], Nullable): Array of recipient email addresses.
* `cc_emails` (TEXT[], Nullable): Array of CC'd email addresses.
* `bcc_emails` (TEXT[], Nullable): Array of BCC'd email addresses.
* `received_at` (TIMESTAMP WITH TIME ZONE, Not Null): Timestamp when email was received.
* `body_text_content` (TEXT, Nullable): Cleaned plain text body of the email. For Phase 1, store directly. Consider offloading very large bodies later.
* `processed_at` (TIMESTAMP WITH TIME ZONE, Nullable): Timestamp of last processing by insight engine.
* `last_analyzed_by_gemini_at` (TIMESTAMP WITH TIME ZONE, Nullable): When Gemini last analyzed this.
* `created_at` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* `updated_at` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* _Constraint_: `UNIQUE(user_id, gmail_message_id)`
* _Justification_: Stores metadata and content for each processed email. Essential for tracking and linking insights.

**`insights` Table:**
* `id` (UUID, Primary Key, Default: `uuid_generate_v4()`): Unique ID for the insight.
* `email_id` (UUID, Foreign Key references `emails.id` ON DELETE CASCADE, Not Null): Email this insight pertains to.
* `user_id` (UUID, Foreign Key references `users.id` ON DELETE CASCADE, Not Null): Owning user.
* `insight_type` (TEXT, Not Null): Enum-like, e.g., 'new_lead', 'urgent_follow_up', 'action_item', 'email_summary', 'sentiment_positive', 'sentiment_negative', 'objection_raised', 'buying_signal'.
* `content` (JSONB, Not Null): Structured data of the insight. Schema varies by `insight_type`.
    * Example for 'new_lead': `{"contact_name": "John Doe", "contact_email": "john.doe@example.com", "company": "ExampleCorp", "summary": "Expressed interest in Product X."}`
    * Example for 'action_item': `{"task": "Schedule demo", "due_date_suggestion": "2025-06-15", "context": "User asked for a demo next week."}`
* `source_llm` (TEXT, Default: 'Gemini', Not Null): Which LLM generated this insight.
* `llm_prompt_reference_id` (TEXT, Nullable): Identifier for the prompt template used.
* `is_new_for_user` (BOOLEAN, Default: `true`, Not Null): Flag to indicate if the user has "seen" this insight (e.g., for badge counts).
* `created_at` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* _Justification_: Stores all intelligence extracted by the LLM. `JSONB` for flexibility. `is_new_for_user` for UI cues.

**`conversations` Table:**
* `id` (UUID, Primary Key, Default: `uuid_generate_v4()`): Unique ID for a conversation turn.
* `user_id` (UUID, Foreign Key references `users.id` ON DELETE CASCADE, Not Null): User involved.
* `session_id` (UUID, Not Null): Groups turns into a single conversation session (frontend can generate this).
* `message_content_user` (TEXT, Nullable): User's message.
* `message_content_agent` (TEXT, Nullable): Agent's response text.
* `agent_response_structured` (JSONB, Nullable): Structured data part of agent's response (e.g., list of leads shown).
* `invoked_tool_name` (TEXT, Nullable): Name of the `assistant-ui.com` tool invoked.
* `invoked_tool_params` (JSONB, Nullable): Parameters passed to the tool.
* `timestamp` (TIMESTAMP WITH TIME ZONE, Default: `now()`, Not Null).
* _Justification_: Logs interactions for history, debugging, and potential future fine-tuning.

## 3. CRUD Operation Signatures/Requirements (Backend Server Perspective - illustrative)

**`users` Table:**
* `createUserProfile(authUserId, email, fullName)`
* `storeGmailTokens(userId, refreshToken, accessToken, expiry)`
* `getGmailTokens(userId)` -> `{ refreshToken, accessToken, expiry }`
* `updateGmailAccessToken(userId, accessToken, expiry)`
* `getUserProfileById(userId)`

**`emails` Table:**
* `createEmailRecord(userId, gmailMessageId, gmailThreadId, subject, senderEmail, recipientEmails, receivedAt, bodyTextContent, ...)`
* `getEmailByGmailMessageId(userId, gmailMessageId)`
* `getEmailsByUser(userId, filters: { dateRange, sender, ... }, limit, offset)`
* `updateEmailProcessedTimestamp(emailId, processedAt)`
* `updateEmailLastAnalyzedByGemini(emailId, analyzedAt)`

**`insights` Table:**
* `createInsight(emailId, userId, insightType, contentJson, sourceLlm, ...)`
* `getInsightsByEmailId(emailId)`
* `getInsightsByUser(userId, filters: { type, dateRange, isNewForUser }, limit, offset)`
* `getNewInsightCountsByUser(userId, insightTypes: string[])` -> `{ insight_type: count }`
* `markInsightsAsSeen(userId, insightIds: UUID[])`

**`conversations` Table:**
* `logConversationTurn(userId, sessionId, userMessage, agentMessage, agentStructuredResponse, toolName, toolParams)`
* `getConversationHistory(userId, sessionId, limit, offset)`

## 4. Indexing Strategy

* **`users` Table:** Primary Key `id` (auto-indexed), Unique index on `email`.
* **`emails` Table:** Primary Key `id`, Unique composite `(user_id, gmail_message_id)`, Index on `user_id`, `received_at`, `sender_email`, `gmail_thread_id`.

* **`insights` Table (JSON):** Add `GIN` index on `(content)` to accelerate containment (`@>`) queries for lead/company filters.
* **`insights` Table:** Primary Key `id`, Index on `email_id`, `user_id`, `(user_id, insight_type, created_at)`, `(user_id, is_new_for_user, insight_type)`.
* **`conversations` Table:** Primary Key `id`, Index on `(user_id, session_id, timestamp)`, Index on `user_id`.

## 5. Data Security Considerations for Cursor's Implementation

* **Row Level Security (RLS):** MANDATORY. Implement RLS policies on all tables...

> **Prototype shortcut** – In local dev we dropped the FK `fk_users_auth` to simplify Gmail OAuth onboarding.  
> In production, prefer linking `public.users.id` to `auth.users.id` via Supabase Auth admin APIs and restoring the FK.


### Example RLS Policy Snippet

```sql
-- Allow a user to read their own rows
CREATE POLICY "User can read own data"
ON insights
FOR SELECT
USING (auth.uid() = user_id);
```

### Data Retention & Archiving

* **Emails** older than 18 months and **insights** older than 24 months roll to `archive_*` tables via nightly cron + COPY.  
* Cold data can then be exported to S3/GCS for long‑term storage, saving Supabase disk.
