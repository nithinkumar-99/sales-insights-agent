# Sales Insights Agent API

A Node.js backend API built with TypeScript, Fastify, and Supabase for the Sales Insights Agent system. This API provides Gmail integration, AI-powered email analysis, and real-time insights extraction.

## 🚀 Features

### Core Capabilities
- **TypeScript** with strict null checks and ES modules
- **Fastify** web framework for high performance
- **Supabase** client integration (service role)
- **Google OAuth2** integration for Gmail access
- **Gemini AI** integration with MCP (Model Context Protocol) support
- **Background Jobs** for email and insight processing
- **Token Encryption** for secure OAuth token storage
- **ESLint** with recommended TypeScript configuration
- **Environment variable validation**
- **Graceful shutdown handling**
- **Comprehensive error handling and logging**

### AI-Powered Insights
- **New Lead Detection**: Automatically identifies potential customers from emails
- **Action Item Extraction**: Finds tasks and follow-up actions in email conversations
- **Urgent Follow-up Detection**: Flags time-sensitive communications
- **Email Summarization**: Provides concise email thread summaries

## 🛠️ Setup

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Environment Configuration
Create `.env` file with the following variables:

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_service_role_key

# Google OAuth2 Configuration
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:4000/api/auth/google/callback

# Token Encryption
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_character_encryption_key

# Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key

# Server Configuration
PORT=4000
HOST=0.0.0.0
LOG_LEVEL=info
NODE_ENV=development
```

### 3. Database Setup
Ensure your Supabase database has the required tables:
- `users` - User profiles and encrypted OAuth tokens
- `emails` - Gmail message storage
- `insights` - Extracted business insights

Refer to `../docs/TechSpec_Data_Supabase.md` for complete schema.

## 📜 Available Commands

- **Development server**: `pnpm dev` - Hot-reload with tsx watch
- **Build**: `pnpm build` - Compile TypeScript to JavaScript
- **Start production**: `pnpm start` - Run compiled JavaScript
- **Lint**: `pnpm lint` - Check code quality
- **Lint and fix**: `pnpm lint:fix` - Auto-fix linting issues
- **Email processor**: `pnpm jobs:email` - Run email processing job
- **Insight processor**: `pnpm jobs:insights` - Run insight extraction job

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)
- `GET /google/initiate?user_email=<email>` - Start Google OAuth flow
- `GET /google/callback` - Handle OAuth callback and token exchange
- `GET /google/status?user_id=<id>` - Check Gmail connection status
- `DELETE /google/disconnect?user_id=<id>` - Disconnect Gmail account

### Insight Routes
- `GET /api/insights/counts?userId=<id>` - Get insight counts by type
- `POST /api/chat/show_new_leads` - Fetch new leads and mark as viewed
- `POST /api/chat/show_action_items` - Fetch action items and mark as viewed
- `POST /api/chat/show_urgent_followups` - Fetch urgent follow-ups and mark as viewed

### Email Processing Routes (`/api/emails`) - Development
- `GET /recent?user_id=<id>&max_results=<num>` - Fetch recent Gmail messages
- `POST /process` - Process emails for insight extraction

### System Routes
- `GET /api/health` - Health check endpoint
- `GET /api/debug/supabase` - Test Supabase database connection

## 🤖 AI Integration

### Gemini API Integration
The API includes a unified Gemini integration with two modes:

#### Simple Requests
```typescript
import { callGeminiSimple } from './lib/gemini.js';

const response = await callGeminiSimple({
  prompt: "Analyze this email for leads",
  context: emailContent
});
```

#### MCP-Compatible Conversations
```typescript
import { callGeminiMcp } from './lib/gemini.js';

const response = await callGeminiMcp(conversationHistory, availableTools);
```

### MCP Tools
The API provides MCP tools for the AI assistant:
- `get_new_leads` - Fetch unread sales leads
- `get_action_items` - Fetch unread action items
- `get_urgent_followups` - Fetch unread urgent follow-ups

## 🔒 Security Features

### Token Encryption
Gmail OAuth tokens are encrypted using AES-256-GCM before storage:
```typescript
class TokenEncryption {
  static encrypt(text: string): string
  static decrypt(encryptedText: string): string
}
```

### Environment Validation
Required environment variables are validated at startup:
- Supabase configuration
- Google OAuth credentials
- Encryption keys
- Gemini API key

### Error Handling
- Production errors are sanitized
- Development mode provides detailed stack traces
- All errors are logged with appropriate levels

## 🏗️ Architecture

### Route Structure
```
src/routes/
├── auth.ts          # Google OAuth2 authentication
├── health.ts        # Health check endpoint
├── insightUi.ts     # Insight management and chat endpoints
└── emailDev.ts      # Development email processing
```

### Core Libraries
```
src/lib/
├── gemini.ts        # Gemini AI integration
├── gmail.ts         # Gmail API wrapper
├── googleAuth.ts    # OAuth2 client management
├── mcp_tools.ts     # MCP tool definitions
└── supabase.ts      # Supabase client configuration
```

### Background Jobs
```
src/jobs/
├── emailProcessor.ts    # Email fetching and storage
└── insightProcessor.ts  # AI-powered insight extraction
```

## 🔄 Background Processing

### Email Processor
Fetches emails from Gmail and stores them in Supabase:
```bash
pnpm jobs:email
```

### Insight Processor
Analyzes stored emails using Gemini AI to extract insights:
```bash
pnpm jobs:insights
```

## 📊 Database Integration

### Supabase Client
The API uses Supabase with service role permissions for:
- User profile management
- Encrypted token storage
- Email message persistence
- Insight data management

### Query Patterns
- Optimized count queries for dashboard metrics
- Batch operations for insight processing
- Encrypted field handling for sensitive data

## 🚀 Development

### Hot Reload
The development server uses `tsx watch` for instant TypeScript compilation and server restart on file changes.

### Type Safety
- Strict TypeScript configuration
- Comprehensive interface definitions
- Runtime type validation with Fastify schemas

### Logging
Structured logging with configurable levels:
- Error tracking with stack traces
- Request/response logging
- Performance monitoring

## 🔧 Environment Variables

### Required Variables
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_KEY` - Service role key for backend operations
- `GOOGLE_OAUTH_CLIENT_ID` - Google OAuth2 client ID
- `GOOGLE_OAUTH_CLIENT_SECRET` - Google OAuth2 client secret
- `GOOGLE_OAUTH_REDIRECT_URI` - OAuth2 callback URL
- `ENCRYPTION_KEY_GMAIL_TOKENS` - 32-character encryption key
- `GEMINI_API_KEY` - Google AI Studio API key

### Optional Variables
- `PORT` - Server port (default: 4000)
- `HOST` - Server host (default: 0.0.0.0)
- `LOG_LEVEL` - Logging level (default: info)
- `NODE_ENV` - Environment mode (development/production)

## 🐛 Troubleshooting

### Common Issues
1. **Missing Environment Variables**: Check all required variables are set
2. **Supabase Connection**: Use `/api/debug/supabase` to test connectivity
3. **OAuth Errors**: Verify Google Cloud Console configuration
4. **Token Encryption**: Ensure encryption key is exactly 32 characters

### Debug Endpoints
- `/api/debug/supabase` - Test database connection
- `/api/health` - Verify server status

### Logging
Enable detailed logging in development:
```env
LOG_LEVEL=debug
NODE_ENV=development
``` 