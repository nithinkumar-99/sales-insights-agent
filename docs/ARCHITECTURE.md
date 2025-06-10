# Sales Insights Agent - Architecture Documentation

## Overview

The Sales Insights Agent is a Python-first AI-powered system that analyzes emails, generates insights, and provides an intelligent chat interface for sales teams. The system uses FastAPI for the backend, React for the frontend, and Supabase for data persistence.

## Current Data & Control Flow

```
┌───────────────┐ 1. User hits chat UI
│ React/Vite UI │───POST /api/chat/message────────────┐
└───────────────┘                                     │
                                                       ▼
                          2. FastAPI router builds history
                  ┌─────────────────────────────────────┐
                  │  /api/chat/message (chat.py)        │
                  │  • passes history to Gemini         │
                  │  • MAX_AGENT_TURNS=1 for responsive │
                  │  • executes tool calls immediately  │
                  └─────────────────────────────────────┘
                               │text / tool calls
                               ▼
                  3. Gemini 2.5-flash (function-calling)
                               │
                         tool call ⇒
                               ▼
                  4. MCP tool  (e.g. get_new_leads)     │
                     queries Supabase → "insights"      │
                               │                       ┌┴─┐
                               │                       │DB│
                               │                       └┬─┘
                               │                         ▲
                               ▼                         │
                  5. response returned, optional         │
                     `display_instruction` drives        │
                     dynamic component in UI             │
```

## Background Jobs

```
Gmail fetch  →  Python Gmail Client (gmail_client.py) writes **emails**
Insight cron →  InsightGenerator parses unprocessed emails and inserts
                insights (lead / action / follow-up) into **insights**
Scheduler   →  jobs/scheduler.py runs generator every 30 minutes
```

## Database Schema

### Core Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `users` | User accounts & OAuth tokens | `id`, `email`, `gmail_tokens` |
| `emails` | Raw Gmail messages | `id`, `user_id`, `subject`, `body`, `processed_for_insights` |
| `insights` | AI-generated insights | `id`, `user_id`, `insight_type`, `content`, `is_read`, `is_new_for_user` |
| `conversations` | Chat conversations | `id`, `user_id`, `title`, `last_message_at` |
| `messages` | Chat messages | `id`, `conversation_id`, `role`, `content` |

### Key Relationships

- `emails.user_id` → `users.id`
- `insights.user_id` → `users.id`
- `insights.email_id` → `emails.id` (optional)
- `conversations.user_id` → `users.id`
- `messages.conversation_id` → `conversations.id`

## System Components

### Backend (Python/FastAPI)

#### Core Modules

- **`api/src/main.py`** - FastAPI application with lifespan management
- **`api/src/core/config.py`** - Configuration management
- **`api/src/core/database.py`** - Supabase client initialization
- **`api/src/routers/chat.py`** - Chat API endpoints
- **`api/src/routers/conversations.py`** - Conversation management

#### AI & Tools

- **`api/src/llm/gemini_client.py`** - Gemini AI integration
- **`api/src/llm/tool_registry.py`** - MCP tool definitions
- **`api/src/mcp_tools/`** - Individual tool implementations
  - `lead_tools.py` - Lead generation and management
  - `action_item_tools.py` - Action item tracking
  - `urgent_followup_tools.py` - Urgent follow-up management

#### Background Services

- **`api/src/jobs/scheduler.py`** - Cron job scheduler
- **`api/src/jobs/insight_generator.py`** - Email processing and insight generation
- **`api/src/services/gmail_client.py`** - Gmail API integration

### Frontend (React/TypeScript)

#### Core Components

- **`frontend/src/components/ChatInterface.tsx`** - Main chat interface
- **`frontend/src/components/Sidebar.tsx`** - Conversation sidebar
- **`frontend/src/components/MessageBubble.tsx`** - Individual message display
- **`frontend/src/hooks/useConversations.ts`** - Conversation state management

#### Features

- Claude-style auto-hiding scrollbars
- Mobile-responsive design with collapsible sidebar
- Real-time conversation management
- Auto-generated conversation titles
- Persistent conversation history

## Environment Variables

### Required

```bash
# Database
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key

# AI
GOOGLE_API_KEY=your_google_api_key

# Optional: Gmail Integration
GOOGLE_OAUTH_CLIENT_ID=your_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:3001/api/auth/google/callback
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_char_encryption_key
```

## API Endpoints

### Chat

- `POST /api/chat/message` - Send chat message and get AI response
- `GET /api/chat/history` - Get chat history (placeholder)

### Conversations

- `GET /api/conversations` - List user conversations
- `POST /api/conversations` - Create new conversation
- `PUT /api/conversations/{id}` - Update conversation
- `DELETE /api/conversations/{id}` - Delete conversation
- `GET /api/conversations/{id}/messages` - Get conversation messages

### System

- `GET /api/health` - Health check
- `GET /api/debug/supabase` - Database connection test

## Deployment

### Development

```bash
# Backend
cd api
pip install -r requirements.txt
uvicorn src.main:app --reload --port 3001

# Frontend
cd frontend
npm install
npm run dev

# Database setup
# Run docs/supabase_schema.sql in Supabase SQL Editor
```

### Production

```bash
# Backend
uvicorn api.src.main:app --host 0.0.0.0 --port 3001

# Frontend
npm run build
# Serve dist/ with your preferred web server

# Background scheduler (optional separate process)
python -m api.jobs.scheduler
```

## Security Considerations

1. **Environment Variables**: All sensitive data stored in environment variables
2. **Token Encryption**: Gmail tokens encrypted before database storage
3. **CORS**: Configured for specific frontend origins
4. **RLS**: Row Level Security enabled on all Supabase tables
5. **Input Validation**: Pydantic models for request/response validation

## Performance Optimizations

1. **Responsive Chat**: MAX_AGENT_TURNS=1 for immediate responses
2. **Database Indexing**: Optimized indexes on frequently queried fields
3. **Connection Pooling**: Supabase handles connection management
4. **Caching**: Settings cached with `@lru_cache`
5. **Background Processing**: Insight generation runs asynchronously

## Monitoring & Logging

- **Structured Logging**: JSON format with appropriate log levels
- **Error Handling**: Global exception handlers with proper HTTP status codes
- **Health Checks**: Built-in health check endpoints
- **Performance Metrics**: Request timing and database query monitoring

## Future Enhancements

1. **Full Gmail Integration**: Replace placeholder with complete OAuth flow
2. **Real-time Updates**: WebSocket support for live conversation updates
3. **Advanced Analytics**: Dashboard for sales insights and metrics
4. **Multi-tenant Support**: Organization-level user management
5. **Email Templates**: AI-generated email responses and templates 