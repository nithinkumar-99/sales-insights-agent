import { FastifyPluginAsync } from 'fastify';
import { callGemini } from '../lib/gemini.js';

interface ChatRequest {
  message: string;
  conversationHistory?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

interface ChatResponse {
  response: string;
  conversationId?: string;
}

interface ErrorResponse {
  error: string;
  message: string;
}

const chatRoutes: FastifyPluginAsync = async (fastify) => {
  // POST /api/chat - Send a message and get AI response
  fastify.post<{
    Body: ChatRequest;
    Reply: ChatResponse | ErrorResponse;
  }>('/chat', async (request, reply) => {
    try {
      const { message, conversationHistory = [] } = request.body;

      if (!message || typeof message !== 'string') {
        return reply.status(400).send({
          error: 'Bad Request',
          message: 'Message is required and must be a string'
        });
      }

      // For now, use the simple callGemini function with a system prompt
      const systemPrompt = `You are SalesAI, an intelligent sales assistant that helps sales professionals manage their leads, emails, and sales pipeline. You have access to:

1. Lead management and prioritization
2. Email analysis and urgent message detection
3. Sales pipeline insights and analytics
4. Action item generation and task management
5. Google Workspace integration for emails and calendar

When users ask about:
- "Show new leads" or "new leads" - Help them understand recent lead activity
- "Urgent emails" - Analyze and prioritize important communications
- "Today's actions" or "top actions" - Provide actionable insights and tasks
- General sales questions - Provide helpful sales advice and strategies

Be conversational, helpful, and focused on sales productivity. If you don't have access to specific data, explain what you would need to help them better.

User message: ${message}`;

      // Call Gemini with the simple interface
      const aiResponse = await callGemini({
        prompt: systemPrompt,
        maxTokens: 1024,
        temperature: 0.7
      });

      return reply.send({
        response: aiResponse
      });

    } catch (error) {
      fastify.log.error('Chat error:', error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to process chat message'
      });
    }
  });

  // GET /api/chat/history - Get conversation history (placeholder for future implementation)
  fastify.get('/chat/history', async (request, reply) => {
    // TODO: Implement conversation history storage and retrieval
    return reply.send({
      conversations: [],
      message: 'Conversation history not yet implemented'
    });
  });
};

export default chatRoutes; 