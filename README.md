# Sales Insights Agent

A comprehensive AI-powered sales insights platform that analyzes Gmail emails to extract actionable business intelligence including new leads, action items, and urgent follow-ups.

## 🚀 Features

### Core Functionality
- **Gmail Integration**: OAuth2-based Gmail access with secure token management
- **AI-Powered Analysis**: Google Gemini API integration for intelligent email analysis
- **Real-time Insights**: Automatic extraction of leads, action items, and urgent follow-ups
- **Interactive Chat Interface**: Assistant-UI powered conversational interface
- **Background Processing**: Automated email processing and insight generation

### Insight Types
- **New Lead Identification**: Automatically detects potential customers and prospects
- **Action Item Extraction**: Identifies tasks and follow-up actions from email conversations
- **Urgent Follow-up Detection**: Flags time-sensitive communications requiring immediate attention
- **Email Summarization**: Provides concise summaries of email threads

## 🏗️ Architecture

This is a full-stack TypeScript application built with:

### Backend (API)
- **Framework**: Fastify with TypeScript
- **Database**: Supabase (PostgreSQL)
- **AI Integration**: Google Gemini API with MCP (Model Context Protocol) support
- **Authentication**: Google OAuth2 with encrypted token storage
- **Background Jobs**: Email and insight processing workers

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Tailwind CSS + Heroicons
- **State Management**: TanStack Query
- **Chat Interface**: Assistant-UI React components

## 📁 Project Structure

```
sales-insights-agent/
├── api/                    # Backend API server
│   ├── src/
│   │   ├── routes/        # API endpoints
│   │   ├── lib/           # Core libraries (Gemini, Gmail, Auth)
│   │   ├── jobs/          # Background processors
│   │   └── index.ts       # Server entry point
│   └── dist/              # Compiled JavaScript
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── tools/         # Insight display components
│   │   └── App.tsx        # Main application
│   └── dist/              # Built frontend assets
├── docs/                  # Documentation
└── pnpm-workspace.yaml    # Monorepo configuration
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- pnpm package manager
- Supabase account
- Google Cloud Console project with Gmail API enabled
- Google AI Studio API key (Gemini)

### 1. Clone and Install
```bash
git clone <repository-url>
cd sales-insights-agent
pnpm install
```

### 2. Environment Configuration

#### API Environment (.env in /api directory)
```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_service_role_key

# Google OAuth2
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:4000/api/auth/google/callback

# Encryption
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_character_encryption_key

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Server Configuration
PORT=4000
HOST=0.0.0.0
LOG_LEVEL=info
NODE_ENV=development
```

#### Frontend Environment (.env in /frontend directory)
```env
VITE_API_URL=http://localhost:4000
```

### 3. Database Setup
The application uses Supabase with the following main tables:
- `users` - User profiles and OAuth tokens
- `emails` - Gmail message storage
- `insights` - Extracted business insights

Refer to `docs/TechSpec_Data_Supabase.md` for complete schema.

### 4. Development

#### Start Both Services
```bash
# Root directory - starts both API and frontend
pnpm dev:api      # API server on :4000
pnpm dev:frontend # Frontend on :5173
```

#### Individual Services
```bash
# API only
cd api && pnpm dev

# Frontend only  
cd frontend && pnpm dev
```

### 5. Production Build
```bash
# Build both API and frontend
pnpm build

# Start production API
cd api && pnpm start
```

## 📡 API Endpoints

### Authentication
- `GET /api/auth/google/initiate` - Start OAuth flow
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/google/status` - Check connection status
- `DELETE /api/auth/google/disconnect` - Disconnect Gmail

### Insights
- `GET /api/insights/counts` - Get insight counts by type
- `POST /api/chat/show_new_leads` - Fetch and mark leads as viewed
- `POST /api/chat/show_action_items` - Fetch and mark action items as viewed
- `POST /api/chat/show_urgent_followups` - Fetch and mark urgent items as viewed

### System
- `GET /api/health` - Health check
- `GET /api/debug/supabase` - Database connection test

### Email Processing (Development)
- `GET /api/emails/recent` - Fetch recent Gmail messages
- `POST /api/emails/process` - Process emails for insights

## 🤖 AI Integration

### Gemini API Features
- **Unified Interface**: Single `callGemini` function supporting both simple requests and MCP-compatible conversations
- **Tool Integration**: MCP tools for fetching leads, action items, and urgent follow-ups
- **Conversation History**: Full context preservation for multi-turn conversations
- **Error Handling**: Comprehensive error handling with detailed logging

### MCP Tools
- `get_new_leads` - Fetch unread sales leads
- `get_action_items` - Fetch unread action items  
- `get_urgent_followups` - Fetch unread urgent follow-ups

## 🔒 Security Features

- **Token Encryption**: Gmail OAuth tokens encrypted at rest using AES-256-GCM
- **Environment Isolation**: Separate development/production configurations
- **CORS Protection**: Configurable cross-origin request handling
- **Input Validation**: Request schema validation with Fastify
- **Error Sanitization**: Production error messages sanitized

## 🚀 Deployment

### Environment Variables Required
Ensure all environment variables are configured in your deployment environment. Missing variables will cause startup failures.

### Build Process
1. Compile TypeScript: `pnpm build`
2. API builds to `api/dist/`
3. Frontend builds to `frontend/dist/`

### Health Monitoring
- API health check: `GET /api/health`
- Database connection test: `GET /api/debug/supabase`

## 📚 Documentation

Detailed documentation available in `/docs`:
- `SystemArchitectureOverview.md` - High-level architecture
- `TechSpec_Data_Supabase.md` - Database schema and design
- `TechSpec_Gmail_MCP.md` - Gmail integration details
- `TechSpec_LLM_GeminiAPI.md` - AI integration specifications
- `TechSpec_UI_AssistantUI.md` - Frontend architecture
- Feature-specific documentation for each insight type

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with proper TypeScript types
4. Test both API and frontend
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues
1. **500 Errors**: Check environment variables are set correctly
2. **OAuth Failures**: Verify Google Cloud Console configuration
3. **Database Errors**: Confirm Supabase connection and schema
4. **Build Failures**: Ensure Node.js 18+ and pnpm are installed

### Debug Endpoints
- `/api/debug/supabase` - Test database connectivity
- Check server logs for detailed error information in development mode 