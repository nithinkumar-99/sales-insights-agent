# Sales Insights Agent - Complete Project Code

## Project Overview

The Sales Insights Agent is a monorepo project built with:
- **Backend**: Fastify + TypeScript + Supabase + Google Gemini AI
- **Frontend**: React + TypeScript + Vite + @assistant-ui/react + Tailwind CSS v4
- **Package Manager**: pnpm with workspaces
- **AI Integration**: Google Gemini 2.0 Flash for email analysis
- **Database**: Supabase with Row Level Security
- **Authentication**: Google OAuth2 for Gmail access

## Project Structure

```
sales-insights-agent/
├── package.json                 # Root workspace configuration
├── pnpm-workspace.yaml         # pnpm workspace settings
├── api/                        # Backend Fastify server
│   ├── package.json
│   ├── src/
│   │   ├── index.ts           # Main server entry point
│   │   ├── routes/            # API route handlers
│   │   ├── lib/               # Utility libraries
│   │   ├── jobs/              # Background job processors
│   │   └── types/             # TypeScript type definitions
│   └── migrations/            # Database migrations
├── frontend/                   # React frontend application
│   ├── package.json
│   ├── src/
│   │   ├── App.tsx            # Main chat interface
│   │   ├── main.tsx           # App entry point with providers
│   │   ├── components/        # Reusable UI components
│   │   ├── tools/             # Assistant UI tool components
│   │   ├── hooks/             # React hooks for API calls
│   │   └── assets/            # Static assets
│   ├── index.html
│   ├── vite.config.ts
│   └── tailwind.config.js
└── docs/                       # Project documentation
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
onlyBuiltDependencies:
  - '@tailwindcss/oxide'
  - esbuild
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

### api/src/routes/emailDev.ts
```typescript
import { FastifyPluginAsync } from 'fastify';
import { createSupabaseAdmin } from '../lib/googleAuth.js';

const emailDevRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /api/emails/latest - Fetch latest emails from database
  fastify.get('/latest', async (request, reply) => {
    const supabaseAdmin = createSupabaseAdmin();
    
    try {
      const { user_id, limit } = request.query as { 
        user_id?: string; 
        limit?: string; 
      };

      if (!user_id) {
        return reply.status(400).send({ error: 'Missing user_id parameter' });
      }

      // Parse limit with default of 5
      const limitNum = limit ? parseInt(limit, 10) : 5;
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return reply.status(400).send({ error: 'Invalid limit parameter (must be 1-100)' });
      }

      // Fetch latest emails from database
      const { data: emails, error } = await supabaseAdmin
        .from('emails')
        .select('*')
        .eq('user_id', user_id)
        .order('received_at', { ascending: false })
        .limit(limitNum);

      if (error) {
        fastify.log.error('Database error fetching emails:', error);
        return reply.status(500).send({ error: 'Failed to fetch emails' });
      }

      fastify.log.info(`Fetched ${emails?.length || 0} emails for user ${user_id}`);

      return reply.status(200).send({
        emails: emails || [],
        count: emails?.length || 0,
        user_id,
        limit: limitNum,
      });

    } catch (error) {
      fastify.log.error('Error in /emails/latest:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export default emailDevRoutes;
```

### api/src/routes/auth.ts
```typescript
import { FastifyPluginAsync } from 'fastify';
import { randomBytes } from 'node:crypto';
import {
  createOAuth2Client,
  generateAuthUrl,
  exchangeCodeForTokens,
  getUserInfo,
  createUserProfile,
  storeGmailTokens,
  getGmailTokens,
  createSupabaseAdmin,
} from '../lib/googleAuth.js';

// Types for OAuth flow
interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

// Encryption utilities for Gmail tokens
class TokenEncryption {
  private static getEncryptionKey(): Buffer {
    const key = process.env.ENCRYPTION_KEY_GMAIL_TOKENS;
    if (!key || key.length !== 64) {
      throw new Error('ENCRYPTION_KEY_GMAIL_TOKENS must be a 64-character hex string (32 bytes)');
    }
    return Buffer.from(key, 'hex');
  }

  static encrypt(text: string): string {
    const key = this.getEncryptionKey();
    const iv = randomBytes(12); // 12-byte IV for GCM
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from('gmail-tokens', 'utf8'));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    // Format: iv:authTag:encryptedData
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  static decrypt(encryptedText: string): string {
    const key = this.getEncryptionKey();
    const [ivHex, authTagHex, encrypted] = encryptedText.split(':');
    
    if (!ivHex || !authTagHex || !encrypted) {
      throw new Error('Invalid encrypted token format');
    }
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from('gmail-tokens', 'utf8'));
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

const authRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /api/auth/google/initiate - Redirect user to Google consent screen
  fastify.get('/google/initiate', async (request, reply) => {
    const supabaseAdmin = createSupabaseAdmin();
    try {
      const { user_email } = request.query as { user_email?: string };
      
      if (!user_email) {
        return reply.status(400).send({ 
          error: 'Missing user_email parameter. In production, this would come from JWT token.' 
        });
      }

      // Ensure user profile exists in Supabase
      try {
        await createUserProfile(supabaseAdmin, {
          email: user_email,
          name: user_email.split('@')[0] || 'User',
        });
      } catch (err) {
        fastify.log.error(err);
        return reply.status(500).send({ error: 'Failed to create user profile' });
      }

      // Generate state parameter for CSRF protection
      const state = randomBytes(32).toString('hex');
      
      // Create OAuth2 client and generate auth URL
      const oauth2Client = createOAuth2Client();
      const authUrl = generateAuthUrl(oauth2Client, state);

      fastify.log.info('Initiating Google OAuth flow', { 
        user_email, 
        state: state.substring(0, 8) + '...'
      });
      
      return reply.redirect(302, authUrl);
      
    } catch (error) {
      fastify.log.error('Error initiating Google OAuth:', error);
      return reply.status(500).send({ error: 'Failed to initiate OAuth flow' });
    }
  });

  // GET /api/auth/google/callback - Exchange code for tokens
  fastify.get('/google/callback', async (request, reply) => {
    const supabaseAdmin = createSupabaseAdmin();
    try {
      const { code, state, error } = request.query as {
        code?: string;
        state?: string;
        error?: string;
      };

      if (error) {
        fastify.log.error('OAuth error from Google:', error);
        return reply.status(400).send({ error: `OAuth error: ${error}` });
      }

      if (!code || !state) {
        return reply.status(400).send({ error: 'Missing authorization code or state parameter' });
      }

      const oauth2Client = createOAuth2Client();
      const tokens = await exchangeCodeForTokens(oauth2Client, code);
      const userInfo = await getUserInfo(tokens.access_token);
      const userProfile = await createUserProfile(supabaseAdmin, userInfo);
      await storeGmailTokens(supabaseAdmin, userProfile.id, tokens);

      fastify.log.info('Successfully completed Gmail OAuth flow', { 
        userId: userProfile.id, 
        email: userInfo.email,
        hasRefreshToken: !!tokens.refresh_token 
      });

      return reply.status(200).send({ connected: true });

    } catch (error) {
      fastify.log.error('Unexpected error in OAuth callback:', error);
      return reply.status(500).send({ error: 'OAuth callback failed' });
    }
  });

  // Additional auth endpoints: /google/status, /google/disconnect
  // ... (see full file for complete implementation)
};

export default authRoutes;
```

### api/src/routes/insightUi.ts
```typescript
import { FastifyInstance, FastifyRequest } from 'fastify';
import { createSupabaseAdmin } from '../lib/googleAuth.js';

const supabase = createSupabaseAdmin();

// Define interfaces for type safety
interface GetCountsQuery {
  userId: string;
}

interface InsightCountsResponse {
  new_lead: number;
  action_item: number;
  urgent_follow_up: number;
}

interface ChatMessagePayload {
  userId: string;
  messageText: string;
}

// Supabase content structure interfaces
interface SupabaseLeadContent {
  contact_name?: string;
  contact_email?: string;
  company?: string;
  summary?: string;
  phone?: string;
  source?: string;
  name?: string;
  email?: string;
}

interface SupabaseActionItemContent {
  task?: string;
  due_date_suggestion?: string;
  context?: string;
  priority?: 'high' | 'medium' | 'low';
  due_date?: string;
  description?: string;
  assignee?: string;
}

interface SupabaseUrgentFollowupContent {
  reason_for_urgency?: string;
  urgency_score?: number;
  contact_name?: string;
  follow_up_action?: string;
  deadline?: string;
  reason?: string;
  name?: string;
  action?: string;
  due_date?: string;
}

export async function insightUiRoutes(fastify: FastifyInstance) {
  // GET /api/insights/counts - Get insight counts for a user
  fastify.get('/api/insights/counts', {
    schema: {
      querystring: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            new_lead: { type: 'integer' },
            action_item: { type: 'integer' },
            urgent_follow_up: { type: 'integer' },
          },
        },
      },
    },
  }, async (request: FastifyRequest<{ Querystring: GetCountsQuery }>, reply) => {
    const { userId } = request.query;

    try {
      // Use count queries for better performance
      const { count: newLeadCount, error: newLeadError } = await supabase
        .from('insights')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('insight_type', 'new_lead')
        .eq('is_new_for_user', true);

      if (newLeadError) throw newLeadError;

      const { count: actionItemCount, error: actionItemError } = await supabase
        .from('insights')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('insight_type', 'action_item')
        .eq('is_new_for_user', true);

      if (actionItemError) throw actionItemError;

      const { count: urgentFollowUpCount, error: urgentFollowUpError } = await supabase
        .from('insights')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('insight_type', 'urgent_follow_up')
        .eq('is_new_for_user', true);

      if (urgentFollowUpError) throw urgentFollowUpError;

      const responsePayload: InsightCountsResponse = {
        new_lead: newLeadCount || 0,
        action_item: actionItemCount || 0,
        urgent_follow_up: urgentFollowUpCount || 0,
      };

      return reply.send(responsePayload);
    } catch (error: any) {
      request.log.error('Error fetching insight counts:', error);
      return reply.status(500).send({ 
        error: 'Failed to fetch insight counts', 
        details: error.message 
      });
    }
  });

  // POST /api/chat/message - Handle chat messages and commands
  fastify.post('/api/chat/message', {
    schema: {
      body: {
        type: 'object',
        required: ['userId', 'messageText'],
        properties: {
          userId: { type: 'string' },
          messageText: { type: 'string' },
        },
      },
    },
  }, async (request: FastifyRequest<{ Body: ChatMessagePayload }>, reply) => {
    const { userId, messageText } = request.body;
    const command = messageText.trim().toLowerCase();

    request.log.info(`Received chat command: '${command}' for userId: ${userId}`);

    try {
      if (command === '/show_new_leads') {
        // Fetch new leads from Supabase
        const { data: leads, error: leadsError } = await supabase
          .from('insights')
          .select('id, email_id, content, created_at')
          .eq('user_id', userId)
          .eq('insight_type', 'new_lead')
          .eq('is_new_for_user', true)
          .order('created_at', { ascending: false })
          .limit(10);

        if (leadsError) throw leadsError;

        // Mark leads as seen
        if (leads && leads.length > 0) {
          const leadIds = leads.map(lead => lead.id);
          await supabase
            .from('insights')
            .update({ is_new_for_user: false, updated_at: new Date().toISOString() })
            .in('id', leadIds)
            .eq('user_id', userId);
        }

        // Map Supabase data to frontend expectations
        const toolArguments = {
          leads: leads 
            ? leads.map(lead => {
                const leadContent = lead.content as SupabaseLeadContent;
                return {
                  id: lead.id,
                  email_id: lead.email_id,
                  content: {
                    name: leadContent.contact_name || leadContent.name,
                    company: leadContent.company,
                    email: leadContent.contact_email || leadContent.email,
                    phone: leadContent.phone,
                    source: leadContent.source || leadContent.summary,
                  },
                  created_at: lead.created_at,
                };
              })
            : [],
        };

        return reply.send({
          role: 'assistant',
          content: leads && leads.length > 0 ? null : [{ type: 'text', text: { value: "No new leads found at the moment." } }],
          tool_calls: leads && leads.length > 0 ? [
            {
              id: `call_${Date.now()}`,
              type: 'function',
              function: {
                name: 'display_lead_list',
                arguments: JSON.stringify(toolArguments),
              },
            },
          ] : undefined,
        });

      } else if (command === '/show_action_items') {
        // Similar implementation for action items with data mapping
        // ... (see full file for complete implementation)
        
      } else if (command === '/show_urgent_followups') {
        // Similar implementation for urgent follow-ups with data mapping
        // ... (see full file for complete implementation)
        
      } else {
        // Basic text response for unhandled commands
        return reply.send({
          role: 'assistant',
          content: [{ 
            type: 'text', 
            text: { 
              value: `I received your message: "${messageText}". I can currently understand /show_new_leads, /show_action_items, and /show_urgent_followups.` 
            } 
          }],
        });
      }
    } catch (error: any) {
      request.log.error('Error processing chat message:', error);
      return reply.status(500).send({
        role: 'assistant',
        content: [{ 
          type: 'text', 
          text: { 
            value: `Sorry, I encountered an error: ${error.message}` 
          } 
        }],
      });
    }
  });

  // Legacy POST endpoints for backward compatibility
  // /api/chat/show_new_leads, /api/chat/show_action_items, /api/chat/show_urgent_followups
  // ... (see full file for complete implementation)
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
import { AssistantProvider, AssistantRuntimeProvider, createRuntime } from '@assistant-ui/react';
import App from './App';
import './index.css';

// Backend API URL configuration
const API_BASE_URL = 'http://localhost:4000/api';

const runtime = createRuntime({
  // Critical function that sends messages to the backend
  async onSendMessage(message) {
    console.log('Attempting to send message to backend:', JSON.stringify(message, null, 2));

    // Extract text content safely from user messages
    const textContent = message.content?.[0]?.text?.value || '';
    if (!textContent && message.role === 'user') {
      console.warn('User message has no text content. Sending empty string to backend.', message);
    }

    try {
      // Send message to backend chat endpoint
      const response = await fetch(`${API_BASE_URL}/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // TODO: Replace with actual user ID from auth system
          userId: 'MOCK_USER_ID', 
          messageText: textContent,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Backend error:', response.status, errorText);
        return { 
          role: 'assistant', 
          content: [{ 
            type: 'text', 
            text: { value: `Error from backend: ${errorText || response.statusText}` }
          }] 
        };
      }

      const backendResponse = await response.json();
      console.log('Received response from backend:', JSON.stringify(backendResponse, null, 2));
      
      // Backend response should be an assistant-ui Message object
      return backendResponse;

    } catch (error) {
      console.error('Network or other error sending message:', error);
      return { 
        role: 'assistant', 
        content: [{ 
          type: 'text', 
          text: { value: 'Error: Could not connect to the assistant. Please check the network connection.' }
        }] 
      };
    }
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AssistantProvider>
      <AssistantRuntimeProvider runtime={runtime}>
        <App />
      </AssistantRuntimeProvider>
    </AssistantProvider>
  </React.StrictMode>,
);
```

### frontend/src/App.tsx
```typescript
import React, { useEffect } from 'react';
import { ThreadScreen, ChatInput, useChat, ChatMessage } from '@assistant-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Tool UI components for displaying insights
import { LeadListComponent } from './tools/LeadListComponent';
import { ActionItemListComponent } from './tools/ActionItemListComponent';
import { UrgentFollowupListComponent } from './tools/UrgentFollowupListComponent';

// Suggestion chips component for quick actions
import { SuggestionChips } from './components/SuggestionChips';

// React Query client for API state management
const queryClient = new QueryClient();

// Mock user ID - replace with actual auth system
const MOCK_USER_ID = '123e4567-e89b-12d3-a456-426614174000';

export default function App() {
  const { addTool } = useChat(); // Hook to register tool renderers

  useEffect(() => {
    // Register custom React components for tool calls from backend
    // Tool names must match the 'function.name' in backend tool_call objects

    addTool({
      name: 'display_lead_list',
      component: LeadListComponent,
    });

    addTool({
      name: 'display_action_item_list',
      component: ActionItemListComponent,
    });

    addTool({
      name: 'display_urgent_followup_list',
      component: UrgentFollowupListComponent,
    });

  }, [addTool]);

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        fontFamily: 'system-ui, sans-serif',
        background: '#f9f9f9',
      }}>
        <header style={{
          background: '#2c3e50',
          color: 'white',
          padding: '12px 20px',
          textAlign: 'center',
          boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
          fontSize: '1.2em',
        }}>
          Sales Insights Chat Agent
        </header>

        {/* Main chat area */}
        <div style={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: '15px',
        }}>
          <ThreadScreen
            welcomeMessage={{
              role: 'assistant',
              content: [{ 
                type: 'text', 
                text: { 
                  value: "Hello! I'm your Sales Insights Agent. How can I help you today? You can ask questions or use the quick actions below." 
                } 
              }]
            }}
            components={{
              ChatMessage: (props) => (
                <ChatMessage
                  {...props}
                  style={{
                    message: { 
                      maxWidth: '85%', 
                      borderRadius: "12px", 
                      padding: '10px 15px', 
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)' 
                    },
                    user: { 
                      background: '#007bff', 
                      color: 'white', 
                      alignSelf: "flex-end" 
                    },
                    assistant: { 
                      background: '#f0f0f0', 
                      color: '#212529', 
                      alignSelf: "flex-start" 
                    },
                  }}
                />
              ),
            }}
          />
        </div>

        {/* Quick action suggestion chips */}
        <SuggestionChips userId={MOCK_USER_ID} />

        {/* Chat input area */}
        <div style={{
          padding: '10px 15px',
          borderTop: '1px solid #e0e0e0',
          background: '#ffffff',
          boxShadow: '0 -2px 5px rgba(0,0,0,0.05)',
        }}>
          <ChatInput
            placeholder="Type a command like /show_new_leads or ask a question..."
          />
        </div>
      </div>
    </QueryClientProvider>
  );
}
```

### frontend/src/components/SuggestionChips.tsx
```typescript
import React, { useEffect } from 'react';
import { useChat } from '@assistant-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

// Icons for the chips
import { UserGroupIcon, ClipboardDocumentListIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const API_BASE_URL = 'http://localhost:4000/api';

interface SuggestionChipConfig {
  label: string;
  command: string;
  countKey: 'new_lead' | 'action_item' | 'urgent_follow_up';
  icon: React.ComponentType<{ className?: string }>;
}

// Configuration for the suggestion chips
const CHIPS_CONFIG: SuggestionChipConfig[] = [
  { label: 'New Leads', command: '/show_new_leads', countKey: 'new_lead', icon: UserGroupIcon },
  { label: 'Action Items', command: '/show_action_items', countKey: 'action_item', icon: ClipboardDocumentListIcon },
  { label: 'Urgent F/U', command: '/show_urgent_followups', countKey: 'urgent_follow_up', icon: ExclamationTriangleIcon },
];

interface InsightCountsResponse {
  new_lead: number;
  action_item: number;
  urgent_follow_up: number;
}

interface SuggestionChipsProps {
  userId: string;
}

export const SuggestionChips: React.FC<SuggestionChipsProps> = ({ userId }) => {
  const { addMessage } = useChat(); // Hook to add messages to chat

  // Fetch insight counts using React Query
  const { data: insightCounts, isLoading, error, refetch } = useQuery<InsightCountsResponse, Error>({
    queryKey: ['insightCounts', userId],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/insights/counts`, {
        params: { userId },
      });
      return response.data;
    },
    refetchInterval: 30000, // Poll every 30 seconds
    staleTime: 15000, // Consider data fresh for 15 seconds
  });

  const handleChipClick = (command: string) => {
    // Add command as user message to chat thread
    addMessage({
      role: 'user',
      content: [{ type: 'text', text: { value: command } }],
    });
  };

  if (error) {
    console.error("Error fetching insight counts:", error.message);
  }
  
  if (isLoading && !insightCounts) {
     return <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0', height: '40px' }}></div>;
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '10px',
      padding: '10px 15px',
      borderBottom: '1px solid #e0e0e0',
    }}>
      {CHIPS_CONFIG.map((chip) => {
        const count = insightCounts?.[chip.countKey as keyof InsightCountsResponse] || 0;
        const IconComponent = chip.icon;

        return (
          <button
            key={chip.command}
            onClick={() => handleChipClick(chip.command)}
            disabled={isLoading && !insightCounts}
            style={{
              background: '#ffffff',
              border: '1px solid #cccccc',
              borderRadius: '20px',
              padding: '8px 16px',
              fontSize: '13px',
              color: '#333333',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              position: 'relative',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseOver={(e) => { 
              e.currentTarget.style.backgroundColor = '#f0f0f0'; 
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
            }}
            onMouseOut={(e) => { 
              e.currentTarget.style.backgroundColor = '#ffffff'; 
              e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
            }}
          >
            <IconComponent style={{ width: '16px', height: '16px', color: '#555555' }} />
            {chip.label}
            {count > 0 && (
              <span style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                background: '#e74c3c',
                color: 'white',
                borderRadius: '50%',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 'bold',
                lineHeight: '1',
                minWidth: '18px',
                textAlign: 'center',
                boxShadow: '0 0 0 2px white',
              }}>
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
```

---

## Tool Components

The frontend includes three main tool components that render insights data:

### LeadListComponent
- **Purpose**: Displays new leads from email analysis
- **Props**: `{ leads: Array<LeadData> }`
- **Expected Data**: `name`, `company`, `email`, `phone`, `source`

### ActionItemListComponent  
- **Purpose**: Displays action items extracted from emails
- **Props**: `{ actionItems: Array<ActionItemData> }`
- **Expected Data**: `task`, `description`, `priority`, `due_date`, `assignee`

### UrgentFollowupListComponent
- **Purpose**: Displays urgent follow-up items
- **Props**: `{ urgentFollowups: Array<UrgentFollowupData> }`
- **Expected Data**: `reason_for_urgency`, `urgency_score`, `contact_name`, `follow_up_action`, `deadline`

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

/* Custom scrollbar styles */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

/* Assistant UI custom styles */
.assistant-ui-thread {
  max-width: 100%;
}

.tool-container {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin: 0.5rem 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
```

---

## Environment Variables

### Backend (.env)
```bash
# Supabase Configuration
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Google OAuth Configuration
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:4000/api/auth/google/callback

# Encryption Key for Gmail Tokens (64-character hex string)
ENCRYPTION_KEY_GMAIL_TOKENS=your_64_character_hex_encryption_key

# Google Gemini AI Configuration
GOOGLE_GEMINI_API_KEY=your_gemini_api_key

# Server Configuration
PORT=4000
HOST=0.0.0.0
LOG_LEVEL=info
NODE_ENV=development
```

---

## Development Commands

### Root Level
```bash
# Install all dependencies
pnpm install:all

# Start both backend and frontend in development mode
pnpm dev:api & pnpm dev:frontend

# Build both applications
pnpm build
```

### Backend (api/)
```bash
# Development mode with hot reload
pnpm dev

# Build TypeScript
pnpm build

# Start production server
pnpm start

# Run background jobs
pnpm jobs:email
pnpm jobs:insights

# Linting
pnpm lint
pnpm lint:fix
```

### Frontend (frontend/)
```bash
# Development mode with hot reload
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Linting
pnpm lint
```

---

## Key Features

1. **AI-Powered Email Analysis**: Uses Google Gemini 2.0 Flash to analyze emails and extract insights
2. **Real-time Chat Interface**: Built with @assistant-ui/react for seamless conversation flow
3. **Tool-based UI**: Dynamic rendering of insights through registered tool components
4. **Suggestion Chips**: Quick action buttons with real-time count badges
5. **Google OAuth Integration**: Secure Gmail access with encrypted token storage
6. **Type-Safe API**: Full TypeScript implementation with proper interfaces
7. **Responsive Design**: Modern UI with Tailwind CSS v4
8. **Real-time Updates**: Automatic polling for new insights and counts
9. **Data Mapping**: Robust field mapping between database and frontend components
10. **Error Handling**: Comprehensive error handling throughout the application

---

## Architecture Highlights

- **Monorepo Structure**: Clean separation of backend and frontend with shared workspace
- **Assistant UI Integration**: Leverages @assistant-ui/react for chat interface and tool calling
- **Data Flow**: Supabase → Backend API → Tool Calls → Frontend Components
- **Security**: Encrypted token storage, CORS protection, input validation
- **Performance**: Efficient count queries, React Query caching, optimized re-renders
- **Scalability**: Modular component architecture, extensible tool system
- **Developer Experience**: Hot reload, TypeScript, ESLint, comprehensive logging

---

## Current Status

The Sales Insights Agent is fully functional with:
- ✅ Backend API with all endpoints implemented
- ✅ Frontend chat interface with @assistant-ui/react integration
- ✅ Tool registration and rendering system
- ✅ Suggestion chips with real-time counts
- ✅ Data mapping between Supabase and frontend components
- ✅ Google OAuth integration for Gmail access
- ✅ Type-safe implementation throughout
- ✅ Comprehensive error handling and logging

The system is ready for end-to-end testing and can be extended with additional features like natural language processing, more insight types, and enhanced UI components. 