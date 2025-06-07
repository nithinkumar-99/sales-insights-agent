# Sales Insights Agent - System Architecture Overview

## Executive Summary

The Sales Insights Agent is a comprehensive AI-powered platform that analyzes Gmail emails to extract actionable business intelligence. The system automatically identifies new leads, action items, and urgent follow-ups, presenting them through an intuitive chat interface powered by Google's Gemini AI.

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Sales Insights Agent                         │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React + TypeScript)                                 │
│  ├── Assistant-UI Chat Interface                               │
│  ├── Insight Visualization Components                          │
│  ├── TanStack Query State Management                           │
│  └── Tailwind CSS + Heroicons UI                              │
├─────────────────────────────────────────────────────────────────┤
│  Backend API (Fastify + TypeScript)                           │
│  ├── Authentication Routes (Google OAuth2)                     │
│  ├── Insight Management Routes                                 │
│  ├── Email Processing Routes                                   │
│  ├── Gemini AI Integration (MCP Support)                      │
│  └── Background Job Processors                                 │
├─────────────────────────────────────────────────────────────────┤
│  Data Layer (Supabase PostgreSQL)                             │
│  ├── Users & Encrypted OAuth Tokens                           │
│  ├── Email Message Storage                                     │
│  ├── Extracted Insights Repository                             │
│  └── Real-time Subscriptions                                   │
├─────────────────────────────────────────────────────────────────┤
│  External Integrations                                         │
│  ├── Gmail API (OAuth2 + Message Fetching)                    │
│  ├── Google Gemini AI (Analysis + MCP Tools)                  │
│  └── Google Cloud OAuth2 (Authentication)                     │
└─────────────────────────────────────────────────────────────────┘
```

## 🔧 Core Components

### 1. Frontend Application (React + TypeScript)

**Technology Stack:**
- React 18 with TypeScript for type safety
- Vite 6 for fast development and optimized builds
- Tailwind CSS 4 for modern, responsive styling
- Assistant-UI for conversational interface
- TanStack Query for state management and API caching

**Key Features:**
- **Chat Interface**: AI-powered conversational interface using Assistant-UI
- **Tool Components**: Custom React components for displaying insights
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Real-time Updates**: Live insight counts and notifications
- **Type Safety**: Comprehensive TypeScript interfaces

**Component Architecture:**
```
src/
├── components/
│   └── SuggestionChips.tsx     # Quick action buttons
├── tools/
│   ├── LeadListComponent.tsx   # New lead visualization
│   ├── ActionItemListComponent.tsx  # Action item display
│   └── UrgentFollowupListComponent.tsx  # Urgent item alerts
├── App.tsx                     # Main application shell
└── main.tsx                    # React DOM entry point
```

### 2. Backend API Server (Fastify + TypeScript)

**Technology Stack:**
- Fastify web framework for high performance
- TypeScript with strict null checks
- Supabase client for database operations
- Google APIs for Gmail and OAuth2
- Axios for external API communication

**Route Structure:**
```
src/routes/
├── auth.ts          # Google OAuth2 authentication flow
├── insightUi.ts     # Insight management and chat endpoints
├── emailDev.ts      # Development email processing
└── health.ts        # System health monitoring
```

**Core Libraries:**
```
src/lib/
├── gemini.ts        # Unified Gemini AI integration
├── gmail.ts         # Gmail API wrapper with error handling
├── googleAuth.ts    # OAuth2 client management
├── mcp_tools.ts     # MCP tool definitions for AI
└── supabase.ts      # Database client configuration
```

**Background Processing:**
```
src/jobs/
├── emailProcessor.ts    # Gmail message fetching and storage
└── insightProcessor.ts  # AI-powered insight extraction
```

### 3. Database Layer (Supabase PostgreSQL)

**Schema Design:**

**Users Table:**
```sql
users (
  id: UUID PRIMARY KEY,
  email: TEXT UNIQUE NOT NULL,
  name: TEXT,
  gmail_access_token: TEXT (encrypted),
  gmail_refresh_token: TEXT (encrypted),
  gmail_token_expiry: TIMESTAMP,
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP
)
```

**Emails Table:**
```sql
emails (
  id: UUID PRIMARY KEY,
  user_id: UUID REFERENCES users(id),
  gmail_message_id: TEXT UNIQUE,
  thread_id: TEXT,
  subject: TEXT,
  from_email: TEXT,
  to_email: TEXT,
  body_text: TEXT,
  body_html: TEXT,
  received_at: TIMESTAMP,
  created_at: TIMESTAMP
)
```

**Insights Table:**
```sql
insights (
  id: UUID PRIMARY KEY,
  user_id: UUID REFERENCES users(id),
  email_id: UUID REFERENCES emails(id),
  insight_type: TEXT CHECK (insight_type IN ('new_lead', 'action_item', 'urgent_follow_up')),
  content: JSONB,
  is_new_for_user: BOOLEAN DEFAULT true,
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP
)
```

### 4. AI Integration (Google Gemini)

**Unified Gemini Interface:**
- **Simple Requests**: Direct prompt-response for basic analysis
- **MCP Conversations**: Multi-turn conversations with tool support
- **Function Calling**: Structured tool execution for insight retrieval

**MCP Tools:**
- `get_new_leads`: Fetch and mark new sales leads as viewed
- `get_action_items`: Retrieve pending action items
- `get_urgent_followups`: Get time-sensitive follow-up items

**Implementation:**
```typescript
// Unified function with overloads
export async function callGemini(req: GeminiRequest): Promise<string>;
export async function callGemini(
  history: GeminiContent[], 
  tools?: any[]
): Promise<string | ParsedGeminiResponse>;
```

### 5. Authentication & Security

**OAuth2 Flow:**
1. User initiates Gmail connection via `/api/auth/google/initiate`
2. Redirect to Google consent screen
3. Callback handling at `/api/auth/google/callback`
4. Token encryption and secure storage in Supabase

**Security Features:**
- **Token Encryption**: AES-256-GCM encryption for OAuth tokens
- **Environment Isolation**: Separate dev/prod configurations
- **CORS Protection**: Configurable cross-origin policies
- **Input Validation**: Fastify schema validation
- **Error Sanitization**: Production error message filtering

## 🔄 Data Flow Architecture

### 1. Email Processing Pipeline

```
Gmail API → Email Processor → Supabase Storage → Insight Processor → Gemini AI → Structured Insights
```

**Detailed Flow:**
1. **Email Fetching**: Background job fetches recent Gmail messages
2. **Storage**: Messages stored in Supabase with metadata
3. **AI Analysis**: Gemini AI analyzes email content for insights
4. **Extraction**: Structured data extraction (leads, actions, urgency)
5. **Storage**: Insights stored with user association and type classification

### 2. Real-time Insight Delivery

```
User Query → Chat Interface → API Endpoint → MCP Tool → Database Query → AI Response → UI Update
```

**Interaction Flow:**
1. **User Input**: Natural language query via chat interface
2. **AI Processing**: Gemini determines appropriate tool to call
3. **Tool Execution**: MCP tool fetches relevant insights from database
4. **Response Generation**: AI formats response with insight data
5. **UI Rendering**: Custom React components display structured insights

### 3. Authentication Flow

```
Frontend → OAuth Initiate → Google Consent → Callback → Token Exchange → Encryption → Storage
```

**Security Flow:**
1. **Initiation**: User starts OAuth flow with email parameter
2. **Consent**: Redirect to Google for permission granting
3. **Callback**: Authorization code received at callback endpoint
4. **Exchange**: Code exchanged for access/refresh tokens
5. **Encryption**: Tokens encrypted using AES-256-GCM
6. **Storage**: Encrypted tokens stored in Supabase users table

## 🚀 Deployment Architecture

### Development Environment
- **Frontend**: Vite dev server on port 5173
- **Backend**: Fastify server on port 4000
- **Database**: Supabase cloud instance
- **Hot Reload**: Both frontend and backend support live reloading

### Production Considerations
- **Build Process**: TypeScript compilation and Vite bundling
- **Environment Variables**: Comprehensive configuration management
- **Health Monitoring**: Health check and debug endpoints
- **Error Handling**: Production-safe error responses
- **Performance**: Optimized queries and caching strategies

## 📊 Performance & Scalability

### Database Optimization
- **Indexed Queries**: Optimized indexes on user_id and insight_type
- **Count Queries**: Efficient count operations for dashboard metrics
- **Batch Processing**: Bulk operations for insight processing

### API Performance
- **Fastify Framework**: High-performance Node.js framework
- **Connection Pooling**: Supabase connection management
- **Caching**: TanStack Query caching on frontend
- **Streaming**: Real-time updates where applicable

### AI Integration Efficiency
- **Token Management**: Intelligent token usage tracking
- **Request Batching**: Efficient Gemini API usage
- **Error Handling**: Robust retry mechanisms
- **Rate Limiting**: Respectful API usage patterns

## 🔮 Future Architecture Considerations

### Scalability Enhancements
- **Microservices**: Potential service decomposition
- **Message Queues**: Async processing with Redis/RabbitMQ
- **CDN Integration**: Static asset optimization
- **Database Sharding**: User-based data partitioning

### Feature Extensions
- **WebSocket Integration**: Real-time insight notifications
- **Multi-tenant Support**: Organization-level user management
- **Advanced Analytics**: Insight trend analysis and reporting
- **Integration Ecosystem**: Additional email providers and CRM systems

### Security Improvements
- **JWT Authentication**: Stateless authentication tokens
- **Role-Based Access**: Granular permission system
- **Audit Logging**: Comprehensive activity tracking
- **Data Encryption**: End-to-end encryption for sensitive data

## 📈 Monitoring & Observability

### Health Monitoring
- **API Health**: `/api/health` endpoint for service status
- **Database Health**: `/api/debug/supabase` for connection testing
- **Error Tracking**: Comprehensive error logging and alerting

### Performance Metrics
- **Response Times**: API endpoint performance monitoring
- **Database Queries**: Query performance and optimization
- **AI Usage**: Gemini API usage and cost tracking
- **User Engagement**: Insight interaction analytics

This architecture provides a solid foundation for the Sales Insights Agent while maintaining flexibility for future enhancements and scalability requirements.
