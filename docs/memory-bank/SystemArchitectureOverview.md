# System Architecture Overview

## Executive Summary

The Sales Insights Agent is a modern, AI-powered sales assistant platform built as a monorepo with the **Lead Gen Buddy AI** frontend and a robust backend API. The system leverages Google Gemini AI for intelligent conversations, Supabase for data persistence, and modern web technologies for a seamless user experience.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Sales Insights Agent Platform                │
├─────────────────────────────────────────────────────────────────┤
│  Frontend: Lead Gen Buddy AI (React + shadcn/ui + Tailwind)    │
│  ├─ Chat Interface with AI Assistant                           │
│  ├─ Sidebar Navigation & Action Buttons                        │
│  ├─ Real-time Conversations & Message Bubbles                  │
│  └─ API Integration Layer (TanStack Query)                     │
├─────────────────────────────────────────────────────────────────┤
│  Backend: Sales Intelligence API (Fastify + TypeScript)        │
│  ├─ Chat Routes (/api/chat)                                    │
│  ├─ Lead Management (/api/leads)                               │
│  ├─ Email Intelligence (/api/emails)                           │
│  ├─ Authentication (/api/auth)                                 │
│  └─ Health & Monitoring (/api/health)                          │
├─────────────────────────────────────────────────────────────────┤
│  AI Layer: Google Gemini Integration                           │
│  ├─ Sales Assistant Persona                                    │
│  ├─ Conversational Context Management                          │
│  └─ Intelligent Response Generation                            │
├─────────────────────────────────────────────────────────────────┤
│  Data Layer: Supabase PostgreSQL                               │
│  ├─ Lead Management Schema                                     │
│  ├─ User Authentication & Sessions                             │
│  ├─ Email Data & Analysis Results                              │
│  └─ Conversation History (planned)                             │
├─────────────────────────────────────────────────────────────────┤
│  External Integrations                                         │
│  ├─ Google OAuth2 (Authentication)                             │
│  ├─ Gmail API (Email Processing)                               │
│  └─ Google Gemini API (AI Conversations)                       │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Frontend: Lead Gen Buddy AI

**Technology Stack:**
- React 18 with TypeScript
- shadcn/ui component library
- Tailwind CSS with custom design system
- Vite build tool with SWC compiler
- TanStack Query for API state management
- React Router for navigation

**Key Components:**
```
frontend/src/
├── components/
│   ├── ui/                    # shadcn/ui base components
│   ├── ChatInterface.tsx      # Main chat component
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── ActionButtons.tsx     # Quick action buttons
│   └── MessageBubble.tsx     # Chat message display
├── pages/
│   ├── Index.tsx             # Main application page
│   └── NotFound.tsx          # 404 error page
├── lib/
│   ├── api.ts                # Backend API integration
│   └── utils.ts              # Helper functions
└── hooks/
    └── use-toast.ts          # Toast notifications
```

**Features:**
- Modern conversational chat interface
- Responsive design with mobile support
- Real-time AI conversations
- Action buttons for quick operations
- Beautiful message bubbles and loading states
- Toast notifications for user feedback

### 2. Backend: Sales Intelligence API

**Technology Stack:**
- Fastify web framework
- TypeScript for type safety
- Supabase client for database operations
- Google Gemini API integration
- AES-256-GCM encryption for sensitive data

**Route Structure:**
```
api/src/routes/
├── chat.ts          # AI conversation endpoints
├── leads.ts         # Lead management CRUD
├── emailDev.ts      # Email intelligence
├── auth.ts          # Authentication
├── health.ts        # Health monitoring
└── insightUi.ts     # Legacy insight routes
```

**Core Services:**
```
api/src/lib/
├── gemini.ts        # Gemini AI integration
├── gmail.ts         # Gmail API wrapper
├── googleAuth.ts    # OAuth2 client
├── supabase.ts      # Database client
└── mcp_tools.ts     # MCP tool definitions
```

### 3. AI Integration Layer

**Google Gemini Integration:**
- Sales assistant persona with specialized prompts
- Context-aware conversation handling
- Intelligent response generation
- Error handling and fallback mechanisms

**Conversation Flow:**
1. User sends message via frontend
2. Frontend calls `POST /api/chat` with message
3. Backend processes with Gemini AI
4. AI generates contextual sales-focused response
5. Response returned to frontend for display

### 4. Data Layer

**Supabase PostgreSQL Schema:**
```sql
-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  score INTEGER DEFAULT 0,
  status TEXT CHECK (status IN ('new', 'contacted', 'qualified', 'converted')),
  last_contact TIMESTAMP,
  source TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Users table (for authentication)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table (planned)
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  messages JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints

### Chat & AI
- `POST /api/chat` - Send message to AI assistant
  - Request: `{ message: string, conversationHistory?: Array }`
  - Response: `{ response: string, conversationId?: string }`
- `GET /api/chat/history` - Get conversation history (planned)

### Lead Management
- `GET /api/leads` - Get all leads with filtering
  - Query params: `status`, `limit`, `offset`
- `GET /api/leads/new` - Get new leads
- `POST /api/leads` - Create new lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### Email Intelligence
- `GET /api/emails/urgent` - Get urgent emails
- `GET /api/emails/summary` - Get email summary

### System
- `GET /api/health` - Health check
- `GET /api/auth/*` - Authentication endpoints

## Security Architecture

### Authentication & Authorization
- Google OAuth2 for user authentication
- JWT tokens for session management
- AES-256-GCM encryption for sensitive data
- Environment variable validation

### Data Protection
- CORS protection configured for frontend
- Input validation on all endpoints
- SQL injection prevention via Supabase
- Encrypted token storage in database

### API Security
- Rate limiting (planned)
- Request validation with TypeScript
- Error sanitization for production
- Secure headers and HTTPS enforcement

## Development Architecture

### Monorepo Structure
```
sales-insights-agent/
├── package.json              # Root workspace config
├── pnpm-workspace.yaml       # pnpm workspace settings
├── api/                      # Backend application
│   ├── src/                  # TypeScript source
│   ├── dist/                 # Compiled JavaScript
│   └── package.json          # Backend dependencies
├── frontend/                 # Lead Gen Buddy AI
│   ├── src/                  # React source
│   ├── dist/                 # Built application
│   └── package.json          # Frontend dependencies
└── docs/                     # Documentation
```

### Build & Deployment
- **Development**: Hot reload with Vite (frontend) and tsx (backend)
- **Production**: Optimized builds with source maps
- **Package Management**: pnpm workspaces for efficient dependency management
- **Type Safety**: TypeScript strict mode across entire codebase

## Performance Considerations

### Frontend Optimization
- Vite with SWC for fast builds and hot reload
- Code splitting with React Router
- TanStack Query for efficient API caching
- Optimized bundle size with tree shaking

### Backend Optimization
- Fastify for high-performance HTTP handling
- Connection pooling with Supabase
- Efficient database queries with proper indexing
- Caching strategies for AI responses (planned)

### Scalability
- Stateless backend design for horizontal scaling
- Database connection pooling
- CDN-ready static asset optimization
- Microservice-ready architecture

## Integration Points

### External Services
1. **Google Gemini API** - AI conversation processing
2. **Supabase** - Database and authentication
3. **Gmail API** - Email data processing
4. **Google OAuth2** - User authentication

### Internal Communication
- REST API between frontend and backend
- WebSocket support planned for real-time features
- Event-driven architecture for background processing

## Monitoring & Observability

### Logging
- Structured logging with Fastify
- Error tracking and reporting
- Performance monitoring
- API usage analytics

### Health Checks
- `/api/health` endpoint for system status
- Database connection monitoring
- External service availability checks

## Future Architecture Considerations

### Planned Enhancements
1. **Real-time Features** - WebSocket integration for live updates
2. **Conversation History** - Persistent chat storage and retrieval
3. **Advanced Analytics** - Dashboard with sales insights
4. **Microservices** - Service decomposition for scalability
5. **Caching Layer** - Redis for improved performance

### Scalability Roadmap
1. **Phase 1** - Current monolithic deployment
2. **Phase 2** - Service separation and caching
3. **Phase 3** - Microservices and container orchestration
4. **Phase 4** - Multi-tenant architecture

---

**Last Updated**: January 2025  
**Version**: 2.0 (Lead Gen Buddy Integration)  
**Architecture Status**: Production Ready (Basic Features)
