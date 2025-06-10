-- Sales Insights Agent - Complete Database Schema
-- This is the final, accurate schema for the Sales Insights Agent

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS insights CASCADE;
DROP TABLE IF EXISTS emails CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop existing views if they exist
DROP VIEW IF EXISTS conversation_summary CASCADE;
DROP VIEW IF EXISTS insight_summary CASCADE;

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Users table - Core user management
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    gmail_tokens JSONB, -- Encrypted Gmail OAuth tokens
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emails table - Gmail messages storage
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    gmail_id VARCHAR(255) UNIQUE NOT NULL, -- Gmail message ID
    thread_id VARCHAR(255), -- Gmail thread ID
    subject TEXT,
    sender VARCHAR(500),
    recipient VARCHAR(500),
    body TEXT,
    snippet TEXT, -- Gmail snippet
    received_at TIMESTAMP WITH TIME ZONE,
    is_read BOOLEAN DEFAULT false,
    processed_for_insights BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insights table - AI-generated insights from emails
CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_id UUID REFERENCES emails(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL, -- 'new_lead', 'action_item', 'urgent_followup'
    content JSONB NOT NULL, -- Structured insight data
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversations table - Chat conversation metadata
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500),
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table - Individual chat messages
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_emails_user_id ON emails(user_id);
CREATE INDEX idx_emails_gmail_id ON emails(gmail_id);
CREATE INDEX idx_emails_processed ON emails(processed_for_insights);
CREATE INDEX idx_emails_received_at ON emails(received_at DESC);

CREATE INDEX idx_insights_user_id ON insights(user_id);
CREATE INDEX idx_insights_type ON insights(type);
CREATE INDEX idx_insights_is_read ON insights(is_read);
CREATE INDEX idx_insights_created_at ON insights(created_at DESC);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_last_message_at ON conversations(last_message_at DESC);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- Create updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emails_updated_at BEFORE UPDATE ON emails
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_insights_updated_at BEFORE UPDATE ON insights
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create useful views
CREATE VIEW conversation_summary AS
SELECT 
    c.id,
    c.user_id,
    c.title,
    c.last_message_at,
    c.created_at,
    c.updated_at,
    COUNT(m.id) as message_count,
    MAX(m.created_at) as latest_message_at
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversation_id
GROUP BY c.id, c.user_id, c.title, c.last_message_at, c.created_at, c.updated_at;

CREATE VIEW insight_summary AS
SELECT 
    i.id,
    i.user_id,
    i.email_id,
    i.type,
    i.content,
    i.is_read,
    i.created_at,
    i.updated_at,
    e.subject as email_subject,
    e.sender as email_sender,
    e.received_at as email_received_at
FROM insights i
LEFT JOIN emails e ON i.email_id = e.id;

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (basic user isolation)
-- Note: You'll need to customize these based on your authentication system

-- Users can only see their own data
CREATE POLICY users_policy ON users
    FOR ALL USING (id = auth.uid()::uuid);

CREATE POLICY emails_policy ON emails
    FOR ALL USING (user_id = auth.uid()::uuid);

CREATE POLICY insights_policy ON insights
    FOR ALL USING (user_id = auth.uid()::uuid);

CREATE POLICY conversations_policy ON conversations
    FOR ALL USING (user_id = auth.uid()::uuid);

-- Messages policy - users can see messages from their conversations
CREATE POLICY messages_policy ON messages
    FOR ALL USING (
        conversation_id IN (
            SELECT id FROM conversations WHERE user_id = auth.uid()::uuid
        )
    );

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Insert a default user for testing (optional)
-- You can remove this in production
INSERT INTO users (id, email, name, is_active) VALUES 
('0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'user@example.com', 'Sales Pro', true)
ON CONFLICT (id) DO NOTHING;

-- Schema setup complete
SELECT 'Sales Insights Agent schema created successfully!' as status; 