# Technical Specification: Google Gemini API Integration

## Overview

The Sales Insights Agent integrates with Google's Gemini AI API to provide intelligent email analysis and conversational capabilities. The implementation features a unified interface supporting both simple prompt-response interactions and advanced MCP (Model Context Protocol) conversations with tool calling capabilities.

## 🚀 Integration Architecture

### Unified Gemini Interface

The system implements a single `callGemini` function with overloaded signatures to support different use cases:

```typescript
// Simple prompt-response for basic analysis
export async function callGemini(req: GeminiRequest): Promise<string>;

// MCP-compatible conversations with tool support
export async function callGemini(
  history: GeminiContent[], 
  tools?: any[]
): Promise<string | ParsedGeminiResponse>;
```

### Core Implementation (`api/src/lib/gemini.ts`)

**Key Features:**
- **Dual Mode Support**: Handles both simple requests and complex conversations
- **Tool Integration**: MCP tool calling for structured data retrieval
- **Error Handling**: Comprehensive error handling with detailed logging
- **Token Management**: Usage tracking and rate limiting
- **Type Safety**: Full TypeScript implementation with strict types

## 📡 API Configuration

### Environment Variables
```env
GOOGLE_API_KEY=your_google_api_key_from_google_ai_studio
```

### API Endpoint
```
Base URL: https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
Authentication: API Key via query parameter
```

### Request Configuration
```typescript
const axiosClient = axios.create({
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  params: { key: process.env.GOOGLE_API_KEY },
  timeout: 20_000, // 20 second timeout
});
```

## 🔧 Implementation Details

### 1. Simple Request Mode

**Use Case**: Direct prompt-response for basic email analysis

**Interface:**
```typescript
interface GeminiRequest {
  prompt: string;
  context?: string;
  maxTokens?: number;
}
```

**Example Usage:**
```typescript
const response = await callGemini({
  prompt: "Analyze this email for potential leads",
  context: emailContent,
  maxTokens: 1024
});
```

**Request Format:**
```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Combined prompt and context"
        }
      ]
    }
  ],
  "generationConfig": {
    "maxOutputTokens": 1024,
    "temperature": 0.1
  }
}
```

### 2. MCP Conversation Mode

**Use Case**: Multi-turn conversations with tool calling capabilities

**Interface:**
```typescript
interface GeminiContent {
  role: 'user' | 'model';
  parts: Array<{
    text?: string;
    functionCall?: {
      name: string;
      args: Record<string, any>;
    };
    functionResponse?: {
      name: string;
      response: Record<string, any>;
    };
  }>;
}
```

**Example Usage:**
```typescript
const response = await callGemini(conversationHistory, availableTools);
```

**Tool Definition Format:**
```typescript
const tools = [
  {
    functionDeclarations: [
      {
        name: 'get_new_leads',
        description: 'Fetches new, unread sales leads for the current user',
        parameters: {
          type: 'object',
          properties: {},
          required: []
        }
      }
    ]
  }
];
```

### 3. Response Handling

**Simple Response:**
```typescript
// Returns plain text response
const textResponse: string = await callGemini(simpleRequest);
```

**MCP Response:**
```typescript
interface ParsedGeminiResponse {
  text?: string;
  functionCall?: {
    name: string;
    args: Record<string, any>;
  };
}

const mcpResponse: ParsedGeminiResponse = await callGemini(history, tools);
```

## 🛠️ MCP Tools Integration

### Available Tools

#### 1. get_new_leads
**Purpose**: Fetch unread sales leads for the current user

**Definition:**
```typescript
export const getNewLeadsToolDefinition = {
  name: 'get_new_leads',
  description: 'Fetches new, unread sales leads for the current user. Returns a list of leads or a message if none are found.',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  }
};
```

**Implementation:**
```typescript
export async function get_new_leads(
  supabase: SupabaseClient,
  userId: string
): Promise<LeadForTool[]>
```

#### 2. get_action_items
**Purpose**: Retrieve pending action items for the user

**Definition:**
```typescript
export const getActionItemsToolDefinition = {
  name: 'get_action_items',
  description: 'Fetches new, unread action items for the current user. Returns a list of action items or a message if none are found.',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  }
};
```

#### 3. get_urgent_followups
**Purpose**: Get time-sensitive follow-up items

**Definition:**
```typescript
export const getUrgentFollowupsToolDefinition = {
  name: 'get_urgent_followups',
  description: 'Fetches new, unread urgent follow-ups for the current user. Returns a list of urgent follow-ups or a message if none are found.',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  }
};
```

### Tool Execution Flow

1. **User Query**: Natural language request via chat interface
2. **AI Analysis**: Gemini determines appropriate tool to call
3. **Tool Invocation**: System executes the specified MCP tool
4. **Data Retrieval**: Tool fetches relevant data from Supabase
5. **Response Generation**: AI formats response with retrieved data
6. **UI Rendering**: Frontend displays structured insights

## 🔒 Security & Error Handling

### API Key Security
- **Environment Variables**: API key stored securely in environment
- **Server-Side Only**: All Gemini API calls made from backend
- **No Client Exposure**: API key never exposed to frontend

### Error Handling Strategy

**Network Errors:**
```typescript
if (error.response) {
  // Server responded with error status
  console.error('Gemini API Error Response Status:', error.response.status);
  console.error('Gemini API Error Response Data:', error.response.data);
  throw new Error(`Gemini API Error: ${error.response.data?.error?.message}`);
} else if (error.request) {
  // Request made but no response received
  throw new Error('Gemini API Error: No response received from Gemini.');
} else {
  // Request setup error
  throw new Error(`Gemini API Error: ${error.message}`);
}
```

**Rate Limiting:**
```typescript
// Token usage tracking
let tokensToday = 0;
const MAX_TOKENS_PER_DAY = 100000;

function guardrails(estimatedTokens: number) {
  if (tokensToday + estimatedTokens > MAX_TOKENS_PER_DAY) {
    throw new Error('Daily token limit exceeded');
  }
}
```

### Input Validation
- **Content Filtering**: Sanitize user inputs before sending to Gemini
- **Token Limits**: Enforce maximum token limits per request
- **Rate Limiting**: Implement usage quotas and throttling

## 📊 Performance Optimization

### Request Optimization
- **Timeout Configuration**: 20-second timeout for API requests
- **Retry Logic**: Automatic retry for transient failures
- **Connection Pooling**: Reuse HTTP connections where possible

### Response Caching
- **Frontend Caching**: TanStack Query caches responses
- **Conversation State**: Maintain conversation history efficiently
- **Tool Result Caching**: Cache tool execution results when appropriate

### Token Management
```typescript
// Estimate token usage for requests
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4); // Rough estimation
}

// Track daily usage
tokensToday += estimateTokens(responseText);
```

## 🔄 Integration Patterns

### Chat Interface Integration

**Conversation Flow:**
```typescript
// Build conversation history
const conversationHistory: GeminiContent[] = [
  {
    role: 'user',
    parts: [{ text: userMessage }]
  },
  // ... previous messages
];

// Call Gemini with tools
const response = await callGemini(conversationHistory, mcpTools);

// Handle response
if (response.functionCall) {
  // Execute tool and continue conversation
  const toolResult = await executeTool(response.functionCall);
  // Add tool response to conversation
} else if (response.text) {
  // Display text response to user
}
```

### Background Processing Integration

**Email Analysis:**
```typescript
// Analyze email for insights
const analysisPrompt = `
Analyze this email for:
1. New sales leads
2. Action items
3. Urgent follow-ups

Email content: ${emailContent}
`;

const insights = await callGemini({
  prompt: analysisPrompt,
  maxTokens: 2048
});
```

## 📈 Monitoring & Analytics

### Usage Tracking
- **API Call Metrics**: Track request frequency and response times
- **Token Usage**: Monitor daily/monthly token consumption
- **Error Rates**: Track API error frequencies and types
- **Tool Usage**: Analyze which MCP tools are most frequently called

### Performance Metrics
- **Response Times**: Monitor API response latencies
- **Success Rates**: Track successful vs failed requests
- **User Engagement**: Measure conversation lengths and tool interactions

### Cost Management
- **Token Budgets**: Set and monitor token usage limits
- **Usage Alerts**: Alert when approaching usage thresholds
- **Cost Optimization**: Optimize prompts for efficiency

## 🔮 Future Enhancements

### Advanced Features
- **Streaming Responses**: Implement real-time response streaming
- **Multi-modal Support**: Add support for image and document analysis
- **Custom Models**: Integration with fine-tuned Gemini models
- **Batch Processing**: Bulk email analysis capabilities

### Tool Ecosystem Expansion
- **Calendar Integration**: Tools for meeting and appointment management
- **CRM Integration**: Direct integration with popular CRM systems
- **Document Analysis**: Tools for analyzing attachments and documents
- **Sentiment Analysis**: Advanced emotional intelligence in communications

### Performance Improvements
- **Response Caching**: Intelligent caching of similar queries
- **Prompt Optimization**: Automated prompt engineering for efficiency
- **Load Balancing**: Distribute requests across multiple API keys
- **Edge Computing**: Deploy closer to users for reduced latency

## 🧪 Testing & Validation

### Unit Testing
```typescript
describe('Gemini API Integration', () => {
  test('should handle simple requests', async () => {
    const response = await callGemini({
      prompt: 'Test prompt',
      maxTokens: 100
    });
    expect(typeof response).toBe('string');
  });

  test('should handle MCP conversations', async () => {
    const history = [{ role: 'user', parts: [{ text: 'Hello' }] }];
    const response = await callGemini(history, []);
    expect(response).toBeDefined();
  });
});
```

### Integration Testing
- **End-to-End Flows**: Test complete conversation flows
- **Tool Execution**: Validate MCP tool calling and responses
- **Error Scenarios**: Test error handling and recovery
- **Performance Testing**: Load testing for high-volume scenarios

This comprehensive Gemini API integration provides a robust foundation for AI-powered sales insights while maintaining flexibility for future enhancements and optimizations.
