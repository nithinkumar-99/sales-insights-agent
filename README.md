# Sales Insights Agent

A comprehensive AI-powered sales assistant that helps sales professionals manage leads, analyze emails, and optimize their sales pipeline through intelligent automation and insights. Built with a modern React frontend and a powerful Python FastAPI backend featuring MCP (Model Context Protocol) agent capabilities.

## 🚀 Features

### **AI-Powered MCP Agent**
- **Intelligent Chat Interface**: Advanced conversational AI with tool-calling capabilities
- **Persistent Conversations**: Full conversation history with auto-generated titles
- **MCP Tool Integration**: Seamless integration with sales tools and data sources
- **Context-Aware Responses**: Maintains conversation history and context
- **Hybrid UI Components**: Dynamic frontend components triggered by AI responses
- **Auto-Scroll & Modern UI**: Claude-style chat interface with smooth scrolling

### **Conversation Management**
- **Persistent Chat History**: All conversations stored in database with full message history
- **Auto-Generated Titles**: AI automatically generates conversation titles after 2 exchanges
- **Conversation CRUD**: Create, read, update, and delete conversations
- **Real-time Updates**: Live conversation list with message counts and timestamps
- **Mobile Responsive**: Collapsible sidebar with mobile-optimized interface

### **Lead Management**
- **Automated Lead Detection**: AI-powered identification of new leads from emails
- **Lead Scoring & Prioritization**: Intelligent ranking based on engagement and potential
- **Lead Lifecycle Tracking**: Complete pipeline management from discovery to conversion
- **Real-time Lead Insights**: Instant access to lead status and next actions

### **Email Intelligence**
- **Gmail Integration**: Secure OAuth2 integration with encrypted token storage
- **AI Email Analysis**: Gemini AI-powered email content analysis and summarization
- **Urgent Follow-up Detection**: Automatic identification of time-sensitive communications
- **Action Item Extraction**: AI extraction of tasks and follow-ups from email content

### **Sales Pipeline Analytics**
- **Pipeline Insights**: Comprehensive analytics on sales performance
- **Actionable Recommendations**: AI-generated suggestions for sales optimization
- **Performance Metrics**: Track conversion rates, response times, and engagement
- **Trend Analysis**: Historical data analysis for strategic planning

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   External      │
│   (React/Vite)  │◄──►│   (FastAPI)     │◄──►│   Services      │
│                 │    │                 │    │                 │
│ • Chat Interface│    │ • MCP Agent     │    │ • Supabase DB   │
│ • Conversations │    │ • Tool Registry │    │ • Gmail API     │
│ • Dynamic UI    │    │ • AI Integration│    │ • Gemini AI     │
│ • Modern Scroll │    │ • Auth & Security│   │ • OAuth2        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### **MCP Agent Flow**
```
User Message → MCP Agent → Gemini AI → Tool Calls → Data Sources → AI Response → Frontend UI
```

### **Conversation Flow**
```
User Input → Save to DB → AI Processing → Save Response → Auto-scroll → Update Sidebar
```

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling with custom scrollbar utilities
- **Modern Chat Interface** with Claude-style scrolling
- **TanStack Query** for state management
- **Dynamic Component System** for AI-triggered UI
- **Responsive Design** with mobile-optimized sidebar

### Backend
- **Python 3.12** with FastAPI
- **Pydantic** for data validation and serialization
- **Google Generative AI** (Gemini) for intelligent analysis
- **Supabase** for database and real-time features
- **Google APIs** for Gmail and OAuth integration
- **AES-256-GCM** encryption for secure token storage

### Database Schema
- **Users**: User management with OAuth integration
- **Conversations**: Persistent chat conversations with metadata
- **Messages**: Individual chat messages with role-based storage
- **Emails**: Email data with AI processing flags
- **Insights**: AI-generated insights from email analysis

### AI & Tools
- **Gemini 1.5 Flash** for fast, intelligent responses
- **MCP (Model Context Protocol)** for tool integration
- **Function Calling** for structured AI interactions
- **Tool Registry** for extensible functionality

## 📋 Prerequisites

- **Python 3.12+** and **pip/pipenv**
- **Node.js 18+** and **pnpm**
- **Google Cloud Project** with Gmail API enabled
- **Supabase** project with required tables
- **Gemini AI API** key

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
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

### 2. Environment Setup

Create `.env` files in both `api/` and `frontend/` directories:

**api/.env:**
```env
# Database
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Google OAuth & Gmail
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

# Security
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_character_encryption_key

# AI
GOOGLE_API_KEY=your_google_api_key

# Server
PORT=3001
LOG_LEVEL=DEBUG
ENVIRONMENT=development
```

**frontend/.env:**
```env
VITE_API_URL=http://localhost:3001
```

### 3. Database Setup

Set up your Supabase database by running the SQL schema:

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `docs/supabase_schema.sql`
4. Execute the SQL to create all tables, views, and functions
5. (Optional) Run `docs/sample_data.sql` to add sample data for testing

### 4. Gmail API Setup

For real email fetching, set up Gmail API credentials:

1. Follow the detailed guide: [docs/GMAIL_SETUP.md](docs/GMAIL_SETUP.md)
2. Download `credentials.json` to the `api/` directory
3. The first run will open a browser for OAuth authorization
4. Tokens will be automatically saved and refreshed

**Note**: Without Gmail setup, the system will work but won't fetch real emails.

The script will create the following tables:

```sql
-- Core tables
users              -- User management with OAuth
conversations      -- Chat conversation metadata  
messages          -- Individual chat messages
emails            -- Email data for processing
insights          -- AI-generated insights

-- Views
conversation_summary  -- Conversations with message counts
insight_summary      -- Insights with related data

-- Features
- UUID primary keys
- Automatic timestamps with triggers
- Row Level Security (RLS) enabled
- Optimized indexes for performance
- Foreign key constraints
```

### 5. Development

Start both frontend and backend in development mode:

```bash
# Terminal 1 - Backend (from api directory)
cd api
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 3001 --log-level debug

# Terminal 2 - Frontend (from frontend directory)
cd frontend
pnpm dev

# Or use workspace commands from root
pnpm dev:api    # Start backend
pnpm dev:frontend # Start frontend
pnpm dev        # Start both
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Docs**: http://localhost:3001/docs

## 🎯 Usage

### Chat Interface Features
1. **Persistent Conversations**: All chats are automatically saved
2. **Auto-Generated Titles**: Conversations get smart titles after 2 exchanges
3. **Modern Scrolling**: Claude-style auto-hiding scrollbars
4. **Mobile Responsive**: Sidebar collapses on mobile devices
5. **Real-time Updates**: Live conversation list with timestamps

### MCP Agent Commands
Try these commands in the chat interface:
   - "Show me new leads from this week"
   - "What urgent emails need my attention?"
   - "Generate action items from recent emails"
   - "Summarize my sales pipeline"
- "Help me prioritize my follow-ups"

### API Endpoints

#### Conversations
- `GET /api/conversations/` - List user conversations
- `POST /api/conversations/` - Create new conversation
- `GET /api/conversations/{id}` - Get conversation with messages
- `PUT /api/conversations/{id}` - Update conversation
- `DELETE /api/conversations/{id}` - Delete conversation
- `POST /api/conversations/{id}/messages` - Add message to conversation

#### MCP Agent
- `POST /api/chat/message` - Send message to MCP agent (with full conversation history)
- `GET /api/chat/history` - Get conversation history (placeholder)

#### Insights & Analytics
- `GET /api/insights/counts` - Get insight counts by type
- `GET /api/insights/new-leads` - Get new lead insights
- `GET /api/insights/action-items` - Get action item insights
- `GET /api/insights/urgent-followups` - Get urgent follow-up insights

#### Email Management
- `GET /api/emails/latest` - Get latest emails
- `GET /api/emails/urgent` - Get urgent emails
- `POST /api/emails/sync` - Sync emails from Gmail
- `POST /api/emails/process` - Process emails for insights

#### Lead Management
- `GET /api/leads` - Get all leads (with filtering)
- `GET /api/leads/new` - Get new leads
- `POST /api/leads` - Create new lead
- `PUT /api/leads/{id}` - Update lead
- `DELETE /api/leads/{id}` - Delete lead

#### Authentication
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/status` - Check authentication status
- `POST /api/auth/logout` - Logout user

#### System
- `GET /api/health` - API health check
- `GET /api/debug/supabase` - Test database connection

## 🎨 Frontend Features

### Modern Chat Interface
- **Claude-style Scrollbars**: Auto-hiding scrollbars that appear on hover
- **Smooth Auto-scroll**: New messages automatically scroll into view
- **Loading States**: Integrated loading indicators in message bubbles
- **Responsive Layout**: Mobile-optimized with collapsible sidebar

### Conversation Management
- **Sidebar Navigation**: Easy access to conversation history
- **Inline Editing**: Click to edit conversation titles
- **Delete Functionality**: Remove conversations with confirmation
- **Real-time Updates**: Live message counts and timestamps

### Custom Scrollbar Styles
```css
.scrollbar-hide        /* Completely hidden (sidebar) */
.scrollbar-modern      /* Visible thin scrollbar (chat) */
.scrollbar-auto-hide   /* Auto-hiding on hover (Claude-style) */
```

## 🔧 Configuration

### MCP Tools
The system includes several built-in MCP tools:

- **get_new_leads**: Fetch new lead insights
- **get_action_items**: Extract action items from emails
- **get_urgent_followups**: Identify urgent follow-ups
- **email_analysis**: Analyze email content and sentiment

### Frontend Configuration
```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true,
    },
  },
}
```

### Backend Configuration
```python
# api/src/core/config.py
class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_SERVICE_KEY: str
    GOOGLE_API_KEY: str
    # ... other settings
```

## 🔒 Security Features

- **OAuth2 Authentication**: Secure Google authentication
- **Token Encryption**: AES-256-GCM encryption for Gmail tokens
- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: Pydantic models for all API inputs
- **SQL Injection Protection**: Parameterized queries via Supabase
- **Row Level Security**: Database-level access control

## 📦 Building for Production

```bash
# Build frontend
cd frontend
pnpm build

# Build backend (if using compiled Python)
cd api
python -m pip install --upgrade build
python -m build

# Or use workspace commands
pnpm build
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build: `cd frontend && pnpm build`
2. Deploy the `dist/` directory
3. Set environment variables:
   - `VITE_API_URL=https://your-api-domain.com`

### Backend (Railway/Heroku/DigitalOcean)
1. Set all required environment variables
2. Deploy the `api/` directory
3. Ensure Python 3.12+ runtime
4. Install dependencies: `pip install -r requirements.txt`
5. Start command: `uvicorn src.main:app --host 0.0.0.0 --port $PORT`

### Database (Supabase)
1. Create project and run the SQL schema from `docs/supabase_schema.sql`
2. Configure Row Level Security (RLS) policies
3. Set up real-time subscriptions if needed

## 🔍 Troubleshooting

### Common Issues

1. **MCP Agent Errors**: Check Gemini API key and tool implementations
2. **Database Connection**: Verify Supabase URL and service key
3. **Gmail Integration**: Ensure OAuth credentials and scopes are correct
4. **Import Errors**: Run from correct directory (`api/` for backend)
5. **Scrolling Issues**: Check CSS classes and container heights

### Debug Commands
```bash
# Test API health
curl http://localhost:3001/api/health

# Test database connection
curl http://localhost:3001/api/debug/supabase

# Test MCP agent (with proper payload)
python test_mcp_agent.py

# Reset database (drop and recreate tables)
# Run docs/supabase_schema.sql in Supabase SQL Editor
```

### Logging
- Backend logs are configured with structured logging
- Frontend uses browser dev tools for debugging
- Set `LOG_LEVEL=DEBUG` for verbose logging

## 🧪 Testing

```bash
# Run backend tests
cd api
python -m pytest

# Run frontend tests
cd frontend
pnpm test

# Run integration tests
python test_mcp_agent.py

# Test database setup
# Run docs/supabase_schema.sql in Supabase SQL Editor
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Add tests if applicable
5. Update documentation
6. Submit a pull request

### Development Guidelines
- Follow Python PEP 8 for backend code
- Use TypeScript strict mode for frontend
- Add type hints and docstrings
- Update tests and documentation
- Test scrolling behavior across browsers

## 📚 Documentation

Comprehensive documentation is available in the `docs/` directory:

- **System Architecture**: Overall system design and data flow
- **API Documentation**: Detailed API endpoint documentation
- **Frontend Integration**: UI component and state management guides
- **Database Schema**: Complete schema with relationships
- **Deployment Guide**: Production deployment instructions
- **Feature Specifications**: Detailed feature requirements and implementations

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support:
1. Check the documentation in the `docs/` directory
2. Review the troubleshooting section above
3. Create an issue in the repository
4. Contact the development team

## 🔮 Roadmap

- [x] Persistent conversation system
- [x] Auto-generated conversation titles
- [x] Modern chat interface with Claude-style scrolling
- [x] Mobile-responsive sidebar
- [ ] Advanced lead scoring algorithms
- [ ] Calendar integration for meeting scheduling
- [ ] Multi-language support
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] CRM integrations (Salesforce, HubSpot)
- [ ] Voice interface capabilities
- [ ] Advanced email templates and automation 

## 📊 Recent Updates

### Version 2.1.0 - Chat Interface Overhaul
- ✅ **Persistent Conversations**: Full conversation history with database storage
- ✅ **Auto-Generated Titles**: AI-powered conversation naming after 2 exchanges
- ✅ **Modern Scrolling**: Claude-style auto-hiding scrollbars
- ✅ **Mobile Responsive**: Collapsible sidebar with mobile optimization
- ✅ **Database Schema**: Updated with conversations and messages tables
- ✅ **Real-time Updates**: Live conversation list with message counts
- ✅ **Improved UX**: Loading states, smooth animations, better error handling 