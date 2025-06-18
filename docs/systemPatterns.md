# System Patterns - Sales Insights Agent

## System Architecture

### High-Level Architecture Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│                    Sales Insights Agent Platform                │
├─────────────────────────────────────────────────────────────────┤
│  Frontend Layer: React + TypeScript                            │
│  ├─ Chat Interface (Conversational UI)                         │
│  ├─ Dynamic Components (AI-triggered UI)                       │
│  ├─ State Management (TanStack Query)                          │
│  └─ API Integration (Relative URLs + Proxy)                    │
├─────────────────────────────────────────────────────────────────┤
│  API Layer: Python FastAPI                                     │
│  ├─ Chat Router (/api/chat/message)                           │
│  ├─ Conversation Management (/api/conversations)               │
│  ├─ Health & Monitoring (/api/health)                          │
│  └─ Authentication (/api/auth)                                 │
├─────────────────────────────────────────────────────────────────┤
│  AI Agent Layer: MCP (Model Context Protocol)                  │
│  ├─ Gemini AI Integration (Function Calling)                   │
│  ├─ Tool Registry (Extensible Tool System)                     │
│  ├─ Context Management (Conversation History)                  │
│  └─ Response Generation (Structured Outputs)                   │
├─────────────────────────────────────────────────────────────────┤
│  Data Layer: Supabase PostgreSQL                               │
│  ├─ Core Tables (Users, Conversations, Messages)               │
│  ├─ Business Data (Emails, Insights, Leads)                    │
│  ├─ Real-time Features (Live Updates)                          │
│  └─ Security (RLS, Encryption)                                 │
├─────────────────────────────────────────────────────────────────┤
│  Background Services                                            │
│  ├─ Email Fetcher (Gmail API Integration)                      │
│  ├─ Insight Generator (AI-powered Analysis)                    │
│  ├─ Scheduler (Cron Jobs)                                      │
│  └─ Monitoring (Health Checks)                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

#### Primary Chat Flow
```
User Input → Frontend → FastAPI Router → MCP Agent → Gemini AI
    ↓                                                      ↓
Database ← Tool Execution ← Tool Registry ← Function Calls
    ↓
Response → Frontend → User Interface Update
```

#### Background Processing Flow
```
Gmail API → Email Fetcher → Database (emails table)
    ↓
Scheduler → Insight Generator → AI Analysis → Database (insights table)
    ↓
Real-time Updates → Frontend Notifications
```

## Key Technical Decisions

### 1. Python-First Backend Architecture ✅

**Decision**: Use Python/FastAPI instead of Node.js/TypeScript
**Reasoning**:
- Superior AI/ML ecosystem (Google AI, scikit-learn, pandas)
- Better performance for data processing and analysis
- Team expertise and faster development
- Rich library ecosystem for email processing and NLP

**Implementation Pattern**:
```python
# FastAPI with async/await for high performance
from fastapi import FastAPI, Depends
from pydantic import BaseModel

app = FastAPI(
    title="Sales Insights Agent API",
    version="1.0.0",
    docs_url="/api/docs"
)

# Structured request/response models
class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

# Dependency injection for database and services
async def get_db():
    return supabase_client
```

### 2. MCP (Model Context Protocol) Agent Pattern ✅

**Decision**: Implement AI agent using MCP for tool integration
**Reasoning**:
- Standardized approach for AI tool calling
- Extensible architecture for adding new capabilities
- Better separation of concerns
- Improved maintainability and testing

**Implementation Pattern**:
```python
# Tool Registry Pattern
class ToolRegistry:
    def __init__(self):
        self.tools = {}
    
    def register_tool(self, name: str, func: callable, schema: dict):
        self.tools[name] = {
            "function": func,
            "schema": schema
        }
    
    async def execute_tool(self, name: str, params: dict):
        if name in self.tools:
            return await self.tools[name]["function"](params)
        raise ValueError(f"Tool {name} not found")

# Individual Tool Pattern
async def get_new_leads(params: dict):
    try:
        # 1. Validate parameters
        # 2. Query database
        # 3. Transform data for frontend
        # 4. Return structured response
        return {"success": True, "data": leads}
    except Exception as e:
        return {"success": False, "error": str(e)}
```

### 3. Conversational-First UI Pattern ✅

**Decision**: Prioritize chat interface over traditional dashboard
**Reasoning**:
- Aligns with AI-first approach
- Reduces cognitive load for users
- More intuitive for natural language interactions
- Enables dynamic UI components triggered by AI

**Implementation Pattern**:
```typescript
// Chat Interface Component Structure
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  display_instruction?: string; // For dynamic UI
}

// Dynamic Component Rendering
const renderMessage = (message: Message) => {
  if (message.display_instruction) {
    return <DynamicComponent instruction={message.display_instruction} />;
  }
  return <MessageBubble content={message.content} />;
};
```

### 4. Data Transformation Layer Pattern ✅

**Decision**: Implement explicit data transformation at API boundaries
**Reasoning**:
- Prevents frontend/backend schema mismatches
- Enables independent evolution of internal and external APIs
- Improves error handling and validation
- Supports multiple frontend clients

**Implementation Pattern**:
```python
# Schema Transformation Pattern
def transform_lead_data(raw_lead: dict) -> dict:
    """Transform database lead to frontend schema"""
    content = raw_lead.get('content', {})
    return {
        'id': raw_lead['id'],
        'content': {
            'contact_name': content.get('contact_name') or content.get('name'),
            'company_name': content.get('company_name') or content.get('company'),
            'lead_score': content.get('lead_score') or content.get('score'),
            'contact_info': content.get('contact_info'),
            'next_steps': content.get('next_steps')
        },
        'created_at': raw_lead['created_at'],
        'is_new_for_user': raw_lead.get('is_new_for_user', True)
    }
```

## Design Patterns in Use

### 1. Repository Pattern (Data Access)

**Purpose**: Abstract database operations and provide clean data access interface
**Implementation**:
```python
class LeadRepository:
    def __init__(self, db_client):
        self.db = db_client
    
    async def get_new_leads(self, user_id: str, limit: int = 10):
        query = self.db.table('insights')\
            .select('*')\
            .eq('user_id', user_id)\
            .eq('insight_type', 'lead')\
            .eq('is_new_for_user', True)\
            .limit(limit)
        
        result = await query.execute()
        return [transform_lead_data(lead) for lead in result.data]
```

### 2. Factory Pattern (Tool Creation)

**Purpose**: Create and configure MCP tools dynamically
**Implementation**:
```python
class ToolFactory:
    @staticmethod
    def create_lead_tools():
        return [
            {
                "name": "get_new_leads",
                "function": get_new_leads,
                "schema": NEW_LEADS_SCHEMA
            },
            {
                "name": "update_lead_status",
                "function": update_lead_status,
                "schema": UPDATE_LEAD_SCHEMA
            }
        ]
```

### 3. Observer Pattern (Real-time Updates)

**Purpose**: Handle real-time data updates and notifications
**Implementation**:
```typescript
// Frontend: Subscribe to real-time updates
const useRealtimeUpdates = (conversationId: string) => {
  useEffect(() => {
    const subscription = supabase
      .channel(`conversation:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      }, (payload) => {
        // Update local state with new message
        updateMessages(payload.new);
      })
      .subscribe();
    
    return () => subscription.unsubscribe();
  }, [conversationId]);
};
```

### 4. Strategy Pattern (AI Response Generation)

**Purpose**: Handle different types of AI responses and tool executions
**Implementation**:
```python
class ResponseStrategy:
    async def generate_response(self, message: str, context: dict):
        raise NotImplementedError

class ToolCallStrategy(ResponseStrategy):
    async def generate_response(self, message: str, context: dict):
        # Execute tools and format response
        pass

class ConversationStrategy(ResponseStrategy):
    async def generate_response(self, message: str, context: dict):
        # Generate conversational response
        pass
```

## Component Relationships

### Frontend Component Hierarchy

```
App
├── ChatInterface
│   ├── MessageList
│   │   ├── MessageBubble (User)
│   │   ├── MessageBubble (Assistant)
│   │   └── DynamicComponent (AI-triggered)
│   ├── MessageInput
│   └── TypingIndicator
├── Sidebar
│   ├── ConversationList
│   ├── ActionButtons
│   └── UserProfile
└── ErrorBoundary
```

### Backend Service Architecture

```
FastAPI Application
├── Routers
│   ├── chat.py (Chat endpoints)
│   ├── conversations.py (Conversation CRUD)
│   └── health.py (System health)
├── Services
│   ├── gemini_client.py (AI integration)
│   ├── gmail_client.py (Email processing)
│   └── supabase_client.py (Database)
├── MCP Tools
│   ├── lead_tools.py
│   ├── action_item_tools.py
│   └── followup_tools.py
└── Background Jobs
    ├── scheduler.py
    └── insight_generator.py
```

### Database Schema Relationships

```sql
-- Core relationship patterns
users (1) → (many) conversations
conversations (1) → (many) messages
users (1) → (many) emails
emails (1) → (many) insights
users (1) → (many) insights

-- Key indexes for performance
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_insights_user_id_type ON insights(user_id, insight_type);
CREATE INDEX idx_emails_user_id_processed ON emails(user_id, processed_for_insights);
```

## Critical Implementation Paths

### 1. Chat Message Processing Path

**Flow**: User Input → API → AI → Tools → Database → Response
**Critical Points**:
- Input validation and sanitization
- Context management and token limits
- Tool execution error handling
- Response formatting and delivery
- Database transaction management

**Performance Optimizations**:
- Set `MAX_AGENT_TURNS=1` for responsive experience
- Implement response caching for common queries
- Use connection pooling for database operations
- Async processing for non-blocking operations

### 2. Email Intelligence Pipeline

**Flow**: Gmail API → Email Fetcher → AI Analysis → Insight Generation → Database
**Critical Points**:
- OAuth token refresh and error handling
- Email content parsing and cleaning
- AI analysis rate limiting and costs
- Duplicate detection and processing
- Real-time notification delivery

**Reliability Patterns**:
- Retry logic for API failures
- Incremental processing with checkpoints
- Error logging and monitoring
- Graceful degradation when services fail

### 3. Real-time Data Synchronization

**Flow**: Database Change → Supabase Realtime → Frontend Update
**Critical Points**:
- Connection management and reconnection
- Message ordering and deduplication
- State synchronization across components
- Error handling for connection failures

**Implementation Details**:
```typescript
// Robust real-time connection management
const useRealtimeConnection = () => {
  const [isConnected, setIsConnected] = useState(false);
  
  useEffect(() => {
    const channel = supabase.channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, 
          (payload) => handleDatabaseChange(payload))
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
        if (status === 'CHANNEL_ERROR') {
          // Implement reconnection logic
          setTimeout(() => channel.subscribe(), 5000);
        }
      });
    
    return () => channel.unsubscribe();
  }, []);
};
```

## Security Patterns

### 1. Authentication and Authorization

**Pattern**: OAuth2 + JWT + Row Level Security
**Implementation**:
```python
# JWT token validation
async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        return user_id
    except JWTError:
        raise credentials_exception

# RLS policies in database
CREATE POLICY "Users can only see their own data" ON conversations
    FOR ALL USING (user_id = auth.uid());
```

### 2. Data Encryption

**Pattern**: AES-256-GCM for sensitive data
**Implementation**:
```python
from cryptography.fernet import Fernet

class EncryptionService:
    def __init__(self, key: str):
        self.cipher = Fernet(key.encode())
    
    def encrypt(self, data: str) -> str:
        return self.cipher.encrypt(data.encode()).decode()
    
    def decrypt(self, encrypted_data: str) -> str:
        return self.cipher.decrypt(encrypted_data.encode()).decode()
```

### 3. Input Validation and Sanitization

**Pattern**: Pydantic models + custom validators
**Implementation**:
```python
from pydantic import BaseModel, validator

class ChatMessage(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    
    @validator('message')
    def validate_message(cls, v):
        if len(v.strip()) == 0:
            raise ValueError('Message cannot be empty')
        if len(v) > 10000:
            raise ValueError('Message too long')
        return v.strip()
```

This system architecture provides a robust, scalable foundation for the Sales Insights Agent with clear separation of concerns, well-defined patterns, and strong security practices. 