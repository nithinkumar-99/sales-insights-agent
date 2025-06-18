# Technical Context - Sales Insights Agent

## Technologies Used

### Frontend Stack

#### Core Framework
- **React 18.2+** with TypeScript
  - Functional components with hooks
  - Strict mode enabled for development
  - Concurrent features for better performance
  - Error boundaries for graceful error handling

#### Build Tools & Development
- **Vite 5.0+** as build tool and dev server
  - Fast HMR (Hot Module Replacement)
  - SWC compiler for TypeScript
  - Built-in proxy for API calls
  - Optimized production builds

#### Styling & UI
- **Tailwind CSS 3.4+** for utility-first styling
  - Custom scrollbar utilities (Claude-style)
  - Responsive design system
  - Dark/light mode support
  - Component-specific styling patterns

#### State Management & Data Fetching
- **TanStack Query (React Query) 5.0+**
  - Server state management
  - Caching and synchronization
  - Background updates
  - Optimistic updates

#### Routing & Navigation
- **React Router 6.0+**
  - Client-side routing
  - Nested routes support
  - Programmatic navigation
  - Route protection

### Backend Stack

#### Core Framework
- **Python 3.12+** with FastAPI
  - Async/await for high performance
  - Automatic API documentation (OpenAPI/Swagger)
  - Pydantic for data validation
  - Dependency injection system

#### AI & Machine Learning
- **Google Generative AI (Gemini)**
  - Gemini 1.5 Flash for fast responses
  - Function calling capabilities
  - Structured output generation
  - Context management

#### Database & Storage
- **Supabase PostgreSQL**
  - Real-time subscriptions
  - Row Level Security (RLS)
  - Built-in authentication
  - RESTful API with PostgREST

#### Background Processing
- **APScheduler** for cron jobs
  - Email fetching scheduler
  - Insight generation tasks
  - System maintenance jobs
  - Error handling and retries

### External Integrations

#### Email Processing
- **Gmail API v1**
  - OAuth2 authentication
  - Email fetching and parsing
  - Thread management
  - Attachment handling

#### Authentication
- **Google OAuth2**
  - Secure user authentication
  - Token refresh handling
  - Scope management
  - Profile information access

#### Security & Encryption
- **Cryptography (Fernet)**
  - AES-256-GCM encryption
  - Secure token storage
  - Key derivation functions
  - Salt generation

## Development Setup

### Prerequisites

#### System Requirements
```bash
# Required versions
Python 3.12+
Node.js 18+
pnpm 8+
Git 2.30+

# Optional but recommended
Docker 24+ (for containerization)
VS Code with extensions
```

#### Environment Configuration
```bash
# Backend environment (.env in api/)
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
GOOGLE_API_KEY=your_google_api_key
GOOGLE_OAUTH_CLIENT_ID=your_oauth_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_oauth_client_secret
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_char_encryption_key
PORT=3001
LOG_LEVEL=DEBUG
ENVIRONMENT=development

# Frontend environment (.env in frontend/)
VITE_API_URL=http://localhost:3001
```

### Development Workflow

#### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd sales-insights-agent

# Install backend dependencies
cd api
pip install -r requirements.txt

# Install frontend dependencies
cd ../frontend
pnpm install

# Install workspace dependencies
cd ..
pnpm install
```

#### Database Setup
```bash
# 1. Create Supabase project
# 2. Copy connection details to .env
# 3. Run schema setup
# Execute docs/supabase_schema.sql in Supabase SQL Editor
# 4. (Optional) Load sample data
# Execute docs/sample_data.sql
```

#### Development Servers
```bash
# Terminal 1: Backend server
cd api
uvicorn src.main:app --reload --port 3001

# Terminal 2: Frontend server
cd frontend
pnpm dev

# Terminal 3: Background scheduler (optional)
cd api
python -m src.jobs.scheduler
```

### Code Organization

#### Backend Structure
```
api/
├── src/
│   ├── core/
│   │   ├── config.py          # Configuration management
│   │   ├── database.py        # Supabase client setup
│   │   └── security.py        # Authentication utilities
│   ├── routers/
│   │   ├── chat.py           # Chat API endpoints
│   │   ├── conversations.py   # Conversation CRUD
│   │   └── health.py         # Health checks
│   ├── services/
│   │   ├── gmail_client.py   # Gmail API integration
│   │   └── encryption.py     # Data encryption
│   ├── llm/
│   │   ├── gemini_client.py  # AI client
│   │   └── tool_registry.py  # MCP tool management
│   ├── mcp_tools/
│   │   ├── lead_tools.py     # Lead management tools
│   │   ├── action_item_tools.py
│   │   └── followup_tools.py
│   ├── jobs/
│   │   ├── scheduler.py      # Background job scheduler
│   │   └── insight_generator.py
│   └── main.py              # FastAPI application
├── requirements.txt         # Python dependencies
└── .env                    # Environment variables
```

#### Frontend Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── ChatInterface.tsx
│   │   ├── Sidebar.tsx
│   │   └── MessageBubble.tsx
│   ├── pages/
│   │   ├── Index.tsx        # Main application
│   │   └── NotFound.tsx
│   ├── hooks/
│   │   ├── useConversations.ts
│   │   └── useToast.ts
│   ├── lib/
│   │   ├── api.ts           # API client
│   │   ├── utils.ts         # Utility functions
│   │   └── supabase.ts      # Supabase client
│   └── main.tsx            # Application entry point
├── package.json            # Dependencies and scripts
├── vite.config.ts          # Vite configuration
└── .env                   # Environment variables
```

## Technical Constraints

### Performance Requirements

#### Response Time Targets
- **Chat responses**: <2 seconds (95th percentile)
- **Database queries**: <100ms average
- **API endpoints**: <500ms average
- **Page load time**: <3 seconds initial load

#### Scalability Constraints
- **Concurrent users**: Support 100+ simultaneous users
- **Database connections**: Max 20 concurrent connections
- **AI API rate limits**: 60 requests per minute per user
- **Email processing**: 1000 emails per hour per user

### Resource Limitations

#### Memory Usage
- **Backend process**: <512MB RAM under normal load
- **Frontend bundle**: <2MB gzipped
- **Database queries**: <50MB result sets
- **File uploads**: <10MB per file

#### Storage Constraints
- **Database storage**: Supabase free tier limits
- **Email attachments**: Store references, not files
- **Conversation history**: 90 days retention
- **Log files**: 30 days retention with rotation

### Security Constraints

#### Data Protection
- **Encryption**: AES-256 for sensitive data at rest
- **Transport**: TLS 1.3 for all communications
- **Authentication**: OAuth2 with JWT tokens
- **Authorization**: Row Level Security (RLS) in database

#### Compliance Requirements
- **GDPR**: User data deletion and export capabilities
- **SOC 2**: Audit logging and access controls
- **Privacy**: No PII in logs or error messages
- **Data retention**: Configurable retention policies

## Dependencies

### Backend Dependencies

#### Core Framework Dependencies
```python
# requirements.txt (key dependencies)
fastapi==0.104.1           # Web framework
uvicorn==0.24.0           # ASGI server
pydantic==2.5.0           # Data validation
python-multipart==0.0.6   # Form data handling
```

#### AI & ML Dependencies
```python
google-generativeai==0.3.2  # Gemini AI integration
google-auth==2.23.4         # Google authentication
google-auth-oauthlib==1.1.0 # OAuth2 flow
google-api-python-client==2.108.0  # Gmail API
```

#### Database & Storage
```python
supabase==2.0.2           # Supabase client
postgrest==0.13.0         # PostgREST client
realtime==1.0.0           # Real-time subscriptions
```

#### Utilities & Security
```python
cryptography==41.0.7      # Encryption utilities
python-jose==3.3.0        # JWT handling
passlib==1.7.4           # Password hashing
python-dotenv==1.0.0     # Environment variables
```

#### Background Processing
```python
apscheduler==3.10.4       # Job scheduling
celery==5.3.4            # Distributed task queue (optional)
redis==5.0.1             # Caching and message broker
```

### Frontend Dependencies

#### Core React Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "@types/react": "^18.2.37",
  "@types/react-dom": "^18.2.15"
}
```

#### Build Tools & Development
```json
{
  "vite": "^5.0.0",
  "@vitejs/plugin-react-swc": "^3.5.0",
  "typescript": "^5.2.2",
  "eslint": "^8.53.0",
  "@typescript-eslint/eslint-plugin": "^6.10.0"
}
```

#### UI & Styling
```json
{
  "tailwindcss": "^3.4.0",
  "@tailwindcss/forms": "^0.5.7",
  "lucide-react": "^0.294.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.0.0"
}
```

#### State Management & API
```json
{
  "@tanstack/react-query": "^5.8.4",
  "@supabase/supabase-js": "^2.38.4",
  "axios": "^1.6.2"
}
```

## Tool Usage Patterns

### Development Tools

#### Code Quality & Formatting
```bash
# Python (Backend)
black .                    # Code formatting
isort .                   # Import sorting
flake8 .                  # Linting
mypy .                    # Type checking

# TypeScript (Frontend)
pnpm lint                 # ESLint
pnpm format               # Prettier
pnpm type-check           # TypeScript compiler
```

#### Testing
```bash
# Backend testing
pytest                    # Unit tests
pytest --cov             # Coverage report
pytest -v tests/integration/  # Integration tests

# Frontend testing
pnpm test                 # Jest unit tests
pnpm test:e2e            # Playwright E2E tests
pnpm test:coverage       # Coverage report
```

#### Database Management
```bash
# Supabase CLI
supabase start           # Local development
supabase db reset        # Reset local database
supabase gen types typescript  # Generate TypeScript types
supabase db push         # Push schema changes
```

### Monitoring & Debugging

#### Logging Patterns
```python
# Backend logging configuration
import logging
from src.core.config import settings

logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)

# Usage in code
logger = logging.getLogger(__name__)
logger.info("Processing chat message", extra={"user_id": user_id})
logger.error("AI API error", extra={"error": str(e)}, exc_info=True)
```

#### Performance Monitoring
```python
# Response time tracking
import time
from functools import wraps

def track_performance(func):
    @wraps(func)
    async def wrapper(*args, **kwargs):
        start_time = time.time()
        result = await func(*args, **kwargs)
        duration = time.time() - start_time
        logger.info(f"{func.__name__} took {duration:.2f}s")
        return result
    return wrapper
```

#### Error Handling Patterns
```python
# Structured error responses
from fastapi import HTTPException
from pydantic import BaseModel

class ErrorResponse(BaseModel):
    error: str
    details: Optional[str] = None
    timestamp: datetime
    request_id: str

# Usage in endpoints
try:
    result = await process_chat_message(message)
    return result
except ValidationError as e:
    raise HTTPException(
        status_code=400,
        detail=ErrorResponse(
            error="Invalid input",
            details=str(e),
            timestamp=datetime.utcnow(),
            request_id=request.headers.get("x-request-id")
        ).dict()
    )
```

### Deployment Patterns

#### Environment Management
```bash
# Development
export ENVIRONMENT=development
export LOG_LEVEL=DEBUG
export CORS_ORIGINS=["http://localhost:3000"]

# Production
export ENVIRONMENT=production
export LOG_LEVEL=INFO
export CORS_ORIGINS=["https://yourdomain.com"]
```

#### Container Configuration
```dockerfile
# Dockerfile for backend
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 3001
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "3001"]
```

#### Health Checks
```python
# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "version": "1.0.0",
        "services": {
            "database": await check_database_health(),
            "ai": await check_ai_service_health(),
            "email": await check_email_service_health()
        }
    }
```

This technical context provides a comprehensive overview of the technology stack, development practices, and operational patterns used in the Sales Insights Agent project. 