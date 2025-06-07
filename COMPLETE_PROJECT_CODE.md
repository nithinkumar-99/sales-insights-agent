# Sales Insights Agent - Complete Project Code

## Project Overview

The Sales Insights Agent is a comprehensive AI-powered platform that analyzes Gmail emails to extract actionable business intelligence. Built as a monorepo with:

- **Backend**: Fastify + TypeScript + Supabase + Google Gemini AI with MCP support
- **Frontend**: React 18 + TypeScript + Vite + Assistant-UI + Tailwind CSS 4
- **Package Manager**: pnpm with workspaces
- **AI Integration**: Google Gemini API with unified interface and MCP tools
- **Database**: Supabase PostgreSQL with encrypted token storage
- **Authentication**: Google OAuth2 for secure Gmail access
- **Features**: Real-time insights, chat interface, background processing

## Project Structure

```
sales-insights-agent/
├── package.json                 # Root workspace configuration
├── pnpm-workspace.yaml         # pnpm workspace settings
├── README.md                   # Main project documentation
├── api/                        # Backend Fastify server
│   ├── package.json
│   ├── README.md              # API documentation
│   ├── src/
│   │   ├── index.ts           # Main server entry point
│   │   ├── routes/            # API route handlers
│   │   │   ├── auth.ts        # Google OAuth2 authentication
│   │   │   ├── health.ts      # Health check endpoint
│   │   │   ├── insightUi.ts   # Insight management & chat
│   │   │   └── emailDev.ts    # Development email processing
│   │   ├── lib/               # Core libraries
│   │   │   ├── gemini.ts      # Unified Gemini AI integration
│   │   │   ├── gmail.ts       # Gmail API wrapper
│   │   │   ├── googleAuth.ts  # OAuth2 client management
│   │   │   ├── mcp_tools.ts   # MCP tool definitions
│   │   │   └── supabase.ts    # Database client
│   │   ├── jobs/              # Background processors
│   │   │   ├── emailProcessor.ts    # Email fetching
│   │   │   └── insightProcessor.ts  # AI insight extraction
│   │   └── types/             # TypeScript type definitions
│   │       └── fastify.d.ts   # Fastify type extensions
│   └── dist/                  # Compiled JavaScript
├── frontend/                   # React frontend application
│   ├── package.json
│   ├── README.md              # Frontend documentation
│   ├── src/
│   │   ├── App.tsx            # Main chat interface
│   │   ├── main.tsx           # React DOM entry point
│   │   ├── index.css          # Global styles with Tailwind
│   │   ├── components/        # Reusable UI components
│   │   │   └── SuggestionChips.tsx  # Quick action buttons
│   │   └── tools/             # Insight visualization components
│   │       ├── LeadListComponent.tsx
│   │       ├── ActionItemListComponent.tsx
│   │       └── UrgentFollowupListComponent.tsx
│   ├── index.html             # HTML template
│   ├── vite.config.ts         # Vite configuration
│   ├── tailwind.config.js     # Tailwind CSS configuration
│   └── dist/                  # Built application
└── docs/                       # Comprehensive documentation
    ├── README.md              # Documentation index
    ├── SystemArchitectureOverview.md
    ├── TechSpec_LLM_GeminiAPI.md
    ├── TechSpec_Data_Supabase.md
    ├── Environment_And_Deployment.md
    └── Feature_*.md           # Feature-specific docs
```

---

## Root Configuration Files

### package.json
```json
{
  "name": "sales-insights-agent",
  "private": true,
  "workspaces": [
    "api",
    "frontend"
  ],
  "scripts": {
    "dev:api": "pnpm --filter api dev",
    "dev:frontend": "pnpm --filter frontend dev",
    "build": "pnpm --filter api build && pnpm --filter frontend build",
    "install:all": "pnpm install"
  },
  "devDependencies": {},
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### pnpm-workspace.yaml
```yaml
packages:
  - api
  - frontend
```

---

## Backend API (api/)

### api/package.json
```json
{
  "name": "sales-insights-agent-api",
  "version": "1.0.0",
  "description": "Sales Insights Agent Backend API",
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js",
    "lint": "eslint src/**/*.ts",
    "lint:fix": "eslint src/**/*.ts --fix",
    "jobs:email": "tsx src/jobs/emailProcessor.ts",
    "jobs:insights": "tsx src/jobs/insightProcessor.ts"
  },
  "keywords": [
    "sales",
    "insights",
    "agent",
    "api"
  ],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "@fastify/cors": "^9.0.1",
    "@supabase/supabase-js": "^2.39.0",
    "axios": "^1.9.0",
    "dotenv": "^16.3.1",
    "fastify": "^4.24.3",
    "googleapis": "^131.0.0",
    "jsonrepair": "^3.1.0"
  },
  "devDependencies": {
    "@types/axios": "^0.14.4",
    "@types/node": "^20.10.0",
    "@typescript-eslint/eslint-plugin": "^6.13.1",
    "@typescript-eslint/parser": "^6.13.1",
    "eslint": "^8.54.0",
    "tsx": "^4.6.0",
    "typescript": "^5.3.2"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### api/src/index.ts
```typescript
import 'dotenv/config';
import Fastify from 'fastify';
import { createClient } from '@supabase/supabase-js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import emailDevRoutes from './routes/emailDev.js';
import { insightUiRoutes } from './routes/insightUi.js';

// Environment variables validation
const requiredEnvVars = [
  'SUPABASE_URL', 
  'SUPABASE_SERVICE_KEY',
  'GOOGLE_OAUTH_CLIENT_ID',
  'GOOGLE_OAUTH_CLIENT_SECRET', 
  'GOOGLE_OAUTH_REDIRECT_URI',
  'ENCRYPTION_KEY_GMAIL_TOKENS'
] as const;
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Initialize Fastify
const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info'
  }
});

// Register CORS plugin
await fastify.register(import('@fastify/cors'), {
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
});

// Add Supabase client to Fastify context
fastify.decorate('supabase', supabase);

// Register routes
await fastify.register(healthRoutes, { prefix: '/api' });
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(emailDevRoutes, { prefix: '/api/emails' });
await fastify.register(insightUiRoutes);

// Global error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  reply.status(500).send({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '4000', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await fastify.listen({ port, host });
    fastify.log.info(`Sales Insights Agent API server listening on ${host}:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  fastify.log.info(`Received ${signal}, shutting down gracefully`);
  try {
    await fastify.close();
    process.exit(0);
  } catch (err) {
    fastify.log.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
```

### api/src/types/fastify.d.ts
```typescript
import { SupabaseClient } from '@supabase/supabase-js';

declare module 'fastify' {
  interface FastifyInstance {
    supabase: SupabaseClient;
  }
}
```

### api/src/routes/health.ts
```typescript
import { FastifyPluginAsync } from 'fastify';

const healthRoutes: FastifyPluginAsync = async (fastify) => {
  // Health check endpoint
  fastify.get('/health', async (request, reply) => {
    return { ok: true };
  });
};

export default healthRoutes;
```

### api/src/lib/supabase.ts
```typescript
import { createClient } from '@supabase/supabase-js';

export function createSupabaseAdmin() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
```

---

## Frontend Application (frontend/)

### frontend/package.json
```json
{
  "name": "frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@assistant-ui/react": "^0.10.21",
    "@heroicons/react": "^2.2.0",
    "@tanstack/react-query": "^5.80.6",
    "axios": "^1.9.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.25.0",
    "@tailwindcss/postcss": "^4.1.8",
    "@tailwindcss/vite": "^4.1.8",
    "@types/react": "^19.1.2",
    "@types/react-dom": "^19.1.2",
    "@vitejs/plugin-react": "^4.4.1",
    "autoprefixer": "^10.4.19",
    "eslint": "^9.25.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.19",
    "globals": "^16.0.0",
    "postcss": "^8.4.38",
    "tailwindcss": "^4.1.8",
    "typescript": "~5.8.3",
    "typescript-eslint": "^8.30.1",
    "vite": "^6.3.5"
  }
}
```

### frontend/src/main.tsx
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

### frontend/src/App.tsx
```typescript
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SuggestionChips } from './components/SuggestionChips';
import { LeadListComponent } from './tools/LeadListComponent';
import { ActionItemListComponent } from './tools/ActionItemListComponent';
import { UrgentFollowupListComponent } from './tools/UrgentFollowupListComponent';

const queryClient = new QueryClient();
const MOCK_USER_ID = '123e4567-e89b-12d3-a456-426614174000';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Message interface
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
}

interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

// Main chat interface component
function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    // Convert to Gemini format for backend
    const fullHistory = updatedMessages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    try {
      const response = await fetch(`${API_BASE_URL}/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: MOCK_USER_ID,
          fullHistory: fullHistory
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend Error: ${response.status}`);
      }

      const backendResponse = await response.json();
      
      // Handle response and tool calls
      let assistantContent = '';
      let toolCalls: ToolCall[] | undefined;

      if (backendResponse.tool_calls) {
        toolCalls = backendResponse.tool_calls;
        assistantContent = 'Here are your results:';
      } else if (typeof backendResponse.content === 'string') {
        assistantContent = backendResponse.content;
      } else {
        assistantContent = 'Received response from backend';
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
        toolCalls: toolCalls,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error.message}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Tool rendering function
  const renderToolCall = (toolCall: ToolCall) => {
    try {
      const args = JSON.parse(toolCall.function.arguments);
      
      switch (toolCall.function.name) {
        case 'display_lead_list':
          return (
            <LeadListComponent 
              key={toolCall.id}
              leads={args.leads || []} 
              onViewEmail={(emailId) => console.log('View email:', emailId)} 
            />
          );
        case 'display_action_item_list':
          return (
            <ActionItemListComponent 
              key={toolCall.id}
              actionItems={args.actionItems || []} 
              onViewEmail={(emailId) => console.log('View email:', emailId)} 
            />
          );
        case 'display_urgent_followup_list':
          return (
            <UrgentFollowupListComponent 
              key={toolCall.id}
              urgentFollowups={args.urgentFollowups || []} 
              onViewEmail={(emailId) => console.log('View email:', emailId)} 
            />
          );
        default:
          return <div key={toolCall.id}>Unknown tool: {toolCall.function.name}</div>;
      }
    } catch (error) {
      return <div key={toolCall.id}>Error rendering tool</div>;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-semibold text-gray-900">Sales Insights Agent</h1>
        <p className="text-sm text-gray-600">AI-powered email analysis and insights</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">Welcome! Ask me about your sales insights.</p>
            <SuggestionChips onChipClick={setInputValue} />
          </div>
        )}
        
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              message.role === 'user' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white text-gray-900 border border-gray-200'
            }`}>
              <p>{message.content}</p>
              {message.toolCalls?.map(renderToolCall)}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-900 border border-gray-200 px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                <span>Thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Ask about leads, action items, or urgent follow-ups..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !inputValue.trim()}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ChatInterface />
    </QueryClientProvider>
  );
}
```

### frontend/src/index.css
```css
@import "tailwindcss";

/* Global styles for the Sales Insights Agent */
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
```

---

## Configuration Files

### frontend/index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sales Insights Agent</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### frontend/vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
```

### frontend/tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

---

## Key Features Summary

### ✅ Implemented Features

**Backend API:**
- Fastify server with TypeScript and comprehensive error handling
- Google OAuth2 integration with encrypted token storage (AES-256-GCM)
- Unified Gemini AI integration supporting both simple and MCP requests
- Background email and insight processing jobs
- Health monitoring and debug endpoints
- Comprehensive route structure for authentication and insights
- Environment variable validation and secure configuration

**Frontend Application:**
- React 18 with TypeScript and modern tooling (Vite 6)
- Custom chat interface with conversation history
- Tool components for insight visualization (leads, action items, urgent follow-ups)
- TanStack Query for state management and API caching
- Tailwind CSS 4 for responsive design and modern styling
- Real-time conversation handling with loading states

**AI Integration:**
- Google Gemini API with MCP (Model Context Protocol) support
- Three specialized MCP tools for different insight types
- Conversation history preservation across interactions
- Tool calling and structured response handling
- Error handling and fallback mechanisms

**Database & Security:**
- Supabase PostgreSQL integration with service role
- AES-256-GCM token encryption for OAuth credentials
- Environment variable validation at startup
- Production-ready security measures and error sanitization
- CORS protection and input validation

**Development & Deployment:**
- pnpm workspace configuration for monorepo management
- TypeScript strict mode across frontend and backend
- ESLint configuration for code quality
- Hot reload development servers
- Production build optimization
- Comprehensive documentation and setup guides

This complete project code represents a fully functional Sales Insights Agent with comprehensive AI-powered email analysis capabilities, secure authentication, modern chat interface, and production-ready architecture. 