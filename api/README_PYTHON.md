# Sales Insights Agent API - FastAPI/Python Backend

## Overview

This is the Python/FastAPI backend for the Sales Insights Agent, replacing the previous TypeScript/Fastify implementation. The new backend provides the same API endpoints with improved performance and Python ecosystem benefits.

## Technology Stack

- **FastAPI** - Modern, fast web framework for building APIs
- **Python 3.8+** - Programming language
- **Pydantic** - Data validation using Python type annotations
- **Uvicorn** - ASGI server for running the application
- **Supabase** - PostgreSQL database client
- **Google Generative AI** - Gemini AI integration
- **python-dotenv** - Environment variable management

## Quick Start

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)
- Access to Supabase database
- Google Gemini API key

### Installation

1. **Install Python dependencies:**
   ```bash
   cd api
   pip install -r requirements.txt
   ```

2. **Set up environment variables:**
   Create a `.env` file in the `api/` directory with:
   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_KEY=your_supabase_service_key
   GEMINI_API_KEY=your_gemini_api_key
   GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
   GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
   GOOGLE_OAUTH_REDIRECT_URI=your_redirect_uri
   ENCRYPTION_KEY_GMAIL_TOKENS=your_encryption_key
   ```

3. **Run the development server:**
   ```bash
   # Option 1: Direct Python execution
   python src/main.py
   
   # Option 2: Using uvicorn with auto-reload
   uvicorn src.main:app --host 0.0.0.0 --port 3001 --reload
   
   # Option 3: Using pnpm scripts (from root directory)
   pnpm dev:api:python
   ```

### Development Scripts

From the root directory:
```bash
# Start Python backend
pnpm dev:api:python

# Start TypeScript backend (legacy)
pnpm dev:api:ts

# Install Python dependencies
pnpm install:python

# Setup Python environment
pnpm setup:python
```

From the api directory:
```bash
# Development with auto-reload
uvicorn src.main:app --host 0.0.0.0 --port 3001 --reload

# Production
python src/main.py

# Install dependencies
pip install -r requirements.txt

# Setup environment
python setup.py
```

## API Endpoints

### Health Check
- `GET /api/health` - System health check

### Chat & AI
- `POST /api/chat` - Send message to AI assistant
- `GET /api/chat/history` - Get conversation history (planned)

### Lead Management
- `GET /api/leads` - Get all leads with filtering
- `GET /api/leads/new` - Get new leads
- `POST /api/leads` - Create new lead
- `PUT /api/leads/{id}` - Update lead
- `DELETE /api/leads/{id}` - Delete lead

### Email Intelligence
- `GET /api/emails/urgent` - Get urgent emails
- `GET /api/emails/summary` - Get email summaries

## Project Structure

```
api/
├── src/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Configuration and settings
│   ├── schemas.py           # Pydantic models and schemas
│   └── routers/
│       ├── __init__.py
│       ├── chat.py          # Chat and AI endpoints
│       ├── leads.py         # Lead management endpoints
│       └── emails.py        # Email intelligence endpoints
├── requirements.txt         # Python dependencies
├── setup.py                # Development setup script
└── README_PYTHON.md        # This file
```

## Configuration

The application uses environment variables for configuration. See `src/config.py` for all available settings:

- **Database**: Supabase URL and service key
- **AI**: Gemini API key
- **OAuth**: Google OAuth credentials
- **Server**: Host, port, debug mode
- **CORS**: Allowed origins for frontend
- **Security**: JWT settings and encryption keys

## Development

### Adding New Endpoints

1. Create or update a router in `src/routers/`
2. Define Pydantic schemas in `src/schemas.py`
3. Include the router in `src/main.py`

### Database Operations

The application uses Supabase client for database operations. See `src/routers/leads.py` for examples of CRUD operations.

### AI Integration

Gemini AI integration is handled in `src/routers/chat.py`. The system uses a sales assistant persona for contextual responses.

## Migration from TypeScript

This FastAPI backend replaces the previous TypeScript/Fastify implementation while maintaining API compatibility:

### What's Changed
- **Language**: TypeScript → Python
- **Framework**: Fastify → FastAPI
- **Validation**: Custom validation → Pydantic
- **Documentation**: Manual → Automatic OpenAPI/Swagger

### What's the Same
- **API Endpoints**: Same URLs and request/response formats
- **Database**: Same Supabase integration
- **AI**: Same Gemini AI integration
- **Frontend Compatibility**: No frontend changes required

## Testing

```bash
# Run the server
uvicorn src.main:app --host 0.0.0.0 --port 3001 --reload

# Test health endpoint
curl http://localhost:3001/api/health

# Test chat endpoint
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, how can you help me?"}'
```

## Deployment

### Production Setup

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set production environment variables**

3. **Run with production ASGI server:**
   ```bash
   uvicorn src.main:app --host 0.0.0.0 --port 3001 --workers 4
   ```

### Docker (Optional)

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY src/ ./src/
EXPOSE 3001

CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "3001"]
```

## Troubleshooting

### Common Issues

1. **Import Errors**: Ensure you're running from the `api/` directory
2. **Environment Variables**: Check `.env` file exists and has correct values
3. **Port Conflicts**: Ensure port 3001 is available
4. **Python Version**: Requires Python 3.8 or higher

### Logs

The application logs to stdout. Set `LOG_LEVEL=debug` in `.env` for verbose logging.

## Next Steps

1. **Authentication**: Implement JWT authentication
2. **Real Email Integration**: Connect to Gmail API
3. **Conversation History**: Implement persistent chat storage
4. **Testing**: Add comprehensive test suite
5. **Monitoring**: Add application monitoring and metrics

---

**Version**: 2.0.0  
**Backend**: FastAPI/Python  
**Status**: Development Ready 