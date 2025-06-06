-- =====================================================
-- Sales Insights Agent - Initial Database Schema
-- Migration: V001_initial.sql
-- Created: 2024
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- TABLES
-- =====================================================

-- Users table - stores user profiles and encrypted Gmail tokens
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    gmail_refresh_token TEXT, -- Encrypted OAuth 2.0 refresh token
    gmail_access_token TEXT,  -- Encrypted OAuth 2.0 access token
    gmail_token_expiry TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    
    -- Foreign key constraint to Supabase auth
    CONSTRAINT fk_users_auth FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Emails table - stores email metadata and content
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    gmail_message_id TEXT NOT NULL,
    gmail_thread_id TEXT NOT NULL,
    subject TEXT,
    sender_email TEXT,
    sender_name TEXT,
    recipient_emails TEXT[],
    cc_emails TEXT[],
    bcc_emails TEXT[],
    received_at TIMESTAMP WITH TIME ZONE NOT NULL,
    body_text_content TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    last_analyzed_by_gemini_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    
    -- Foreign key constraints
    CONSTRAINT fk_emails_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Unique constraint to prevent duplicate emails per user
    CONSTRAINT uk_emails_user_gmail_message UNIQUE (user_id, gmail_message_id)
);

-- Insights table - stores AI-generated insights from emails
CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_id UUID NOT NULL,
    user_id UUID NOT NULL,
    insight_type TEXT NOT NULL,
    content JSONB NOT NULL,
    source_llm TEXT DEFAULT 'Gemini' NOT NULL,
    llm_prompt_reference_id TEXT,
    is_new_for_user BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    
    -- Foreign key constraints
    CONSTRAINT fk_insights_email FOREIGN KEY (email_id) REFERENCES emails(id) ON DELETE CASCADE,
    CONSTRAINT fk_insights_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Check constraint for valid insight types
    CONSTRAINT ck_insights_type CHECK (insight_type IN (
        'new_lead', 'urgent_follow_up', 'action_item', 'email_summary',
        'sentiment_positive', 'sentiment_negative', 'objection_raised', 'buying_signal'
    ))
);

-- Conversations table - stores chat interactions between user and agent
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    session_id UUID NOT NULL,
    message_content_user TEXT,
    message_content_agent TEXT,
    agent_response_structured JSONB,
    invoked_tool_name TEXT,
    invoked_tool_params JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    
    -- Foreign key constraints
    CONSTRAINT fk_conversations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Emails table indexes
CREATE INDEX idx_emails_user_id ON emails(user_id);
CREATE INDEX idx_emails_received_at ON emails(received_at);
CREATE INDEX idx_emails_sender_email ON emails(sender_email);
CREATE INDEX idx_emails_gmail_thread_id ON emails(gmail_thread_id);
CREATE INDEX idx_emails_user_received ON emails(user_id, received_at DESC);
CREATE INDEX idx_emails_processed_at ON emails(processed_at) WHERE processed_at IS NOT NULL;

-- Insights table indexes
CREATE INDEX idx_insights_email_id ON insights(email_id);
CREATE INDEX idx_insights_user_id ON insights(user_id);
CREATE INDEX idx_insights_user_type_created ON insights(user_id, insight_type, created_at DESC);
CREATE INDEX idx_insights_user_new_type ON insights(user_id, is_new_for_user, insight_type) WHERE is_new_for_user = true;
CREATE INDEX idx_insights_type ON insights(insight_type);
CREATE INDEX idx_insights_created_at ON insights(created_at DESC);

-- GIN index on insights content for JSON queries
CREATE INDEX idx_insights_content_gin ON insights USING GIN (content);

-- Conversations table indexes
CREATE INDEX idx_conversations_user_session_timestamp ON conversations(user_id, session_id, timestamp DESC);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_session_id ON conversations(session_id);
CREATE INDEX idx_conversations_timestamp ON conversations(timestamp DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Users table RLS policies
CREATE POLICY "Users can read own profile"
    ON users FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON users FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Emails table RLS policies
CREATE POLICY "Users can read own emails"
    ON emails FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own emails"
    ON emails FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emails"
    ON emails FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own emails"
    ON emails FOR DELETE
    USING (auth.uid() = user_id);

-- Insights table RLS policies
CREATE POLICY "Users can read own insights"
    ON insights FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own insights"
    ON insights FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own insights"
    ON insights FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own insights"
    ON insights FOR DELETE
    USING (auth.uid() = user_id);

-- Conversations table RLS policies
CREATE POLICY "Users can read own conversations"
    ON conversations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own conversations"
    ON conversations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own conversations"
    ON conversations FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own conversations"
    ON conversations FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emails_updated_at
    BEFORE UPDATE ON emails
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- EXAMPLE DATA (for development/testing)
-- =====================================================

-- Note: In production, users will be created through Supabase Auth
-- This is just for reference of the expected data structure

-- Example insight content structures:
-- New Lead: {"contact_name": "John Doe", "contact_email": "john.doe@example.com", "company": "ExampleCorp", "summary": "Expressed interest in Product X."}
-- Action Item: {"task": "Schedule demo", "due_date_suggestion": "2025-06-15", "context": "User asked for a demo next week."}
-- Email Summary: {"summary": "Customer inquiry about pricing for enterprise plan", "key_points": ["Pricing question", "Enterprise features", "Timeline: Q2"]}
-- Sentiment: {"sentiment": "positive", "confidence": 0.85, "key_phrases": ["excited about the product", "looking forward"]}

-- =====================================================
-- COMMENTS AND DOCUMENTATION
-- =====================================================

COMMENT ON TABLE users IS 'User profiles and encrypted Gmail OAuth tokens';
COMMENT ON TABLE emails IS 'Email metadata and content from Gmail API';
COMMENT ON TABLE insights IS 'AI-generated insights extracted from emails';
COMMENT ON TABLE conversations IS 'Chat interactions between users and the AI agent';

COMMENT ON COLUMN users.gmail_refresh_token IS 'Encrypted OAuth 2.0 refresh token for Gmail API';
COMMENT ON COLUMN users.gmail_access_token IS 'Encrypted OAuth 2.0 access token (short-lived)';
COMMENT ON COLUMN insights.content IS 'JSONB structure varies by insight_type - see documentation';
COMMENT ON COLUMN insights.is_new_for_user IS 'Flag for UI badge counts - marks unseen insights';
COMMENT ON COLUMN conversations.agent_response_structured IS 'Structured data part of agent response (e.g., lists, tool results)';

-- =====================================================
-- MIGRATION COMPLETE
-- ===================================================== 