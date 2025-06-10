# Sales Insights Agent API - FastAPI/Python Backend

This is the Python/FastAPI backend for the Sales Insights Agent. It provides an MCP-enabled chat agent to interact with sales data.

## Technology Stack
- **FastAPI**: Modern, fast web framework for building APIs.
- **Python 3.8+**: Programming language.
- **Pydantic**: Data validation using Python type annotations.
- **Uvicorn**: ASGI server for running the application.
- **Supabase-py**: Supabase Python client.
- **Google Generative AI**: Gemini 2.5 Flash for AI capabilities.

## Quick Start

### 1. Installation
```bash
# From the root directory
pnpm install:python

# Or directly in the api directory
cd api
pip install -r requirements.txt
```

### 2. Environment Setup
Create a `.env` file in the `api/` directory:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key
GOOGLE_API_KEY=your_google_api_key
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=your_redirect_uri
ENCRYPTION_KEY_GMAIL_TOKENS=your_encryption_key
```

### 3. Database Setup
```bash
# Setup Supabase schema and migrations
python setup_supabase.py
```

### 4. Run the Server
```bash
# From root directory (recommended)
pnpm dev:api:python

# Or directly with uvicorn
cd api
uvicorn src.main:app --host 0.0.0.0 --port 3001 --reload
```

The API will be available at `http://localhost:3001`

## MCP Agent Features

The Sales Insights Agent includes Model Context Protocol (MCP) tools for:

- **Lead Management**: `get_new_leads` - Fetch and display new sales leads
- **Action Items**: `get_action_items` - Retrieve pending action items
- **Urgent Follow-ups**: `get_urgent_followups` - Get urgent emails requiring attention

### Chat Interface
The agent provides intelligent responses to sales queries:
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id",
    "fullHistory": [
      {
        "role": "user",
        "parts": [{"text": "Show me new leads that need attention"}]
      }
    ]
  }'
```

## API Endpoints

### Core Endpoints
- `GET /api/health` - Health check
- `POST /api/chat/message` - MCP-enabled chat with AI agent

### Conversation Management
- `GET /api/conversations/` - List conversations
- `POST /api/conversations/` - Create conversation
- `GET /api/conversations/{id}` - Get conversation with messages
- `PUT /api/conversations/{id}` - Update conversation
- `DELETE /api/conversations/{id}` - Delete conversation
- `POST /api/conversations/{id}/messages` - Add message to conversation

## Project Structure

```
api/
├── src/
│   ├── main.py                 # FastAPI application entry point
│   ├── core/
│   │   ├── config.py          # Configuration settings
│   │   └── database.py        # Database connection
│   ├── routers/
│   │   ├── chat.py            # MCP chat endpoints
│   │   └── conversations.py   # Conversation management
│   ├── services/
│   │   ├── insight_scheduler.py # Background job scheduler
│   │   └── gmail_client.py     # Gmail integration (placeholder)
│   ├── llm/
│   │   ├── gemini_client.py   # Gemini AI client
│   │   └── tool_registry.py   # MCP tool definitions
│   ├── mcp_tools/
│   │   ├── lead_tools.py      # Lead management tools
│   │   ├── action_item_tools.py # Action item tools
│   │   └── followup_tools.py  # Follow-up tools
│   └── schemas.py             # Pydantic models
├── requirements.txt           # Python dependencies
├── env.sample                # Environment template
└── README.md                 # This file
```

## Development

### Adding New MCP Tools
1. Create tool function in `src/mcp_tools/`
2. Add tool definition to `src/llm/tool_registry.py`
3. Register in `MCP_TOOL_IMPLEMENTATIONS` mapping

### Background Jobs
The system includes an automatic scheduler for processing insights:
```python
# Runs every 30 minutes automatically
from src.services.insight_scheduler import InsightScheduler
```

### Testing
```bash
# Run integration tests
python test_system_integration.py

# Test specific endpoints
curl http://localhost:3001/api/health
```

## Deployment

### Production Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Set production environment variables
export SUPABASE_URL=...
export SUPABASE_SERVICE_KEY=...
export GOOGLE_API_KEY=...

# Run with production server
uvicorn src.main:app --host 0.0.0.0 --port 3001 --workers 4
```

### Docker (Optional)
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY src/ ./src/
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "3001"]
```

## Architecture

This Python-first backend replaces the previous hybrid TypeScript/Python system with:

- **Single Language**: Pure Python stack for consistency
- **MCP Integration**: Built-in Model Context Protocol tools
- **Auto Scheduling**: Background job processing
- **Fast Responses**: 1-3 second chat responses vs 10-30 seconds
- **Clean APIs**: RESTful endpoints with automatic OpenAPI docs

Visit `http://localhost:3001/docs` for interactive API documentation. 