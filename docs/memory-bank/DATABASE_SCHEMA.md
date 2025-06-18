# Sales Insights Agent - Database Schema Documentation

## Overview

The Sales Insights Agent uses Supabase (PostgreSQL) as its primary database. The schema supports AI-powered sales assistance with persistent conversations, email analysis, and lead management.

## Quick Setup

```sql
-- Manual setup: Copy and paste the contents of docs/supabase_schema.sql
-- into your Supabase SQL Editor and execute

-- For sample data: Run docs/sample_data.sql after the schema
```

## Core Tables

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);
```

### Conversations Table  
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_archived BOOLEAN DEFAULT false
);
```

### Messages Table
```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Emails Table
```sql
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT,
    sender VARCHAR(255),
    recipient VARCHAR(255), 
    body TEXT,
    email_date TIMESTAMP WITH TIME ZONE,
    processed_for_insights BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Insights Table
```sql
CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_id UUID REFERENCES emails(id) ON DELETE SET NULL,
    insight_type VARCHAR(50) NOT NULL CHECK (insight_type IN ('lead', 'action_item', 'urgent_followup')),
    content JSONB NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Database Views

### Conversation Summary
```sql
CREATE VIEW conversation_summary AS
SELECT 
    c.id, c.user_id, c.title, c.last_message_at,
    c.created_at, c.updated_at, c.is_archived,
    COUNT(m.id) as message_count,
    u.name as user_name, u.email as user_email
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversation_id
LEFT JOIN users u ON c.user_id = u.id
GROUP BY c.id, u.name, u.email
ORDER BY c.last_message_at DESC;
```

### Insight Summary  
```sql
CREATE VIEW insight_summary AS
SELECT 
    i.id, i.user_id, i.insight_type, i.content,
    i.is_read, i.created_at, i.updated_at,
    e.subject as email_subject, e.sender as email_sender,
    u.name as user_name, u.email as user_email
FROM insights i
LEFT JOIN emails e ON i.email_id = e.id
LEFT JOIN users u ON i.user_id = u.id
ORDER BY i.created_at DESC;
```

## Relationships

```
users (1) ──────────── (∞) conversations
  │                         │
  │                    (1) ──┴── (∞) messages
  │
  ├── (1) ──────────── (∞) emails
  │                         │
  └── (1) ──────────── (∞) insights ──── (0..1) emails
```

## Features

- **UUID Primary Keys**: All tables use UUID for unique identification
- **Automatic Timestamps**: `created_at` and `updated_at` with triggers
- **Row Level Security**: RLS enabled on all tables
- **Optimized Indexes**: Performance indexes on foreign keys and timestamps
- **Data Integrity**: Foreign key constraints with appropriate cascade rules

## Sample Data

The setup script includes:
- 1 test user (`test@example.com`)
- 5 realistic conversations with AI-generated titles
- 25+ sample messages showing natural chat flow
- Sample emails and insights for testing

## Common Queries

```sql
-- Get user's conversations with message counts
SELECT * FROM conversation_summary WHERE user_id = 'user-uuid';

-- Get messages for a conversation
SELECT * FROM messages 
WHERE conversation_id = 'conv-uuid' 
ORDER BY created_at;

-- Get unread insights
SELECT * FROM insight_summary 
WHERE user_id = 'user-uuid' AND is_read = false;

-- Get recent emails needing processing
SELECT * FROM emails 
WHERE processed_for_insights = false 
ORDER BY email_date DESC;
```

## Environment Variables

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
```