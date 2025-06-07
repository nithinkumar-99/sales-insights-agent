import { FastifyInstance, FastifyRequest } from 'fastify';
import { createSupabaseAdmin } from '../lib/googleAuth.js';
import { callGemini, ParsedGeminiResponse, GeminiContent } from '../lib/gemini.js';
import { 
  get_new_leads, 
  getNewLeadsToolDefinition, 
  LeadForTool,
  get_action_items,
  getActionItemsToolDefinition,
  ActionItemForTool,
  get_urgent_followups,
  getUrgentFollowupsToolDefinition,
  UrgentFollowupForTool
} from '../lib/mcp_tools.js';

const supabase = createSupabaseAdmin();

// Available MCP Tools
const availableMcpTools = [
  getNewLeadsToolDefinition,
  getActionItemsToolDefinition,
  getUrgentFollowupsToolDefinition,
  // ... add other tool definitions here
];

// Define the expected query parameters
interface GetCountsQuery {
  userId: string;
}

// Define the structure of the response
interface InsightCountsResponse {
  new_lead: number;
  action_item: number;
  urgent_follow_up: number;
}

// Define the chat message payload
interface ChatMessagePayload {
  userId: string;
  // messageText: string; // We'll get the latest message from fullHistory
  fullHistory: GeminiContent[]; // Expecting the full conversation history from client
}

// Define Supabase insight content structures
interface SupabaseLeadContent {
  contact_name?: string;
  contact_email?: string;
  company?: string;
  summary?: string;
  phone?: string;
  source?: string;
  name?: string; // Alternative field name
  email?: string; // Alternative field name
}

interface SupabaseActionItemContent {
  task?: string;
  due_date_suggestion?: string;
  context?: string;
  priority?: 'high' | 'medium' | 'low';
  due_date?: string; // Alternative field name
  description?: string; // Alternative field name
  assignee?: string;
}

interface SupabaseUrgentFollowupContent {
  reason_for_urgency?: string;
  urgency_score?: number;
  contact_name?: string;
  follow_up_action?: string;
  deadline?: string;
  reason?: string; // Alternative field name
  name?: string; // Alternative field name
  action?: string; // Alternative field name
  due_date?: string; // Alternative field name
}

// Define the insight record structure from Supabase
interface SupabaseInsightRecord {
  id: string;
  email_id: string;
  content: SupabaseLeadContent | SupabaseActionItemContent | SupabaseUrgentFollowupContent;
  created_at: string;
}

export async function insightUiRoutes(fastify: FastifyInstance) {
  // Debug endpoint to test Supabase connection
  fastify.get('/api/debug/supabase', async (request, reply) => {
    try {
      console.log('Testing Supabase connection...');
      console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? 'Set' : 'Not set');
      console.log('SUPABASE_SERVICE_KEY:', process.env.SUPABASE_SERVICE_KEY ? 'Set' : 'Not set');
      
      const { data, error } = await supabase
        .from('users')
        .select('count', { count: 'exact', head: true });
      
      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      return reply.send({ 
        success: true, 
        message: 'Supabase connection working',
        userCount: data
      });
    } catch (error: any) {
      console.error('Supabase connection test failed:', error);
      return reply.status(500).send({ 
        error: 'Supabase connection failed', 
        details: error.message,
        stack: error.stack
      });
    }
  });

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
      console.error('Full error details:', error);
      return reply.status(500).send({ 
        error: 'Failed to fetch insight counts', 
        details: error.message || 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  });

  // POST /api/chat/show_new_leads - Get new leads and mark as viewed
  fastify.post('/api/chat/show_new_leads', async (request, reply) => {
    const { user_id } = request.body as { user_id: string };

    if (!user_id) {
      return reply.status(400).send({ error: 'user_id is required' });
    }

    try {
      // Get new leads
      const { data: insights } = await supabase
        .from('insights')
        .select('*')
        .eq('user_id', user_id)
        .eq('insight_type', 'new_lead')
        .eq('is_new_for_user', true)
        .order('created_at', { ascending: false });

      // Mark as viewed
      if (insights && insights.length > 0) {
        await supabase
          .from('insights')
          .update({ is_new_for_user: false })
          .eq('user_id', user_id)
          .eq('insight_type', 'new_lead')
          .eq('is_new_for_user', true);
      }

      // Return assistant-ui tool call format
      return {
        type: 'tool_call',
        tool_name: 'LeadListComponent',
        parameters: {
          leads: insights || [],
          onViewEmail: (emailId: string) => `/show_email ${emailId}`,
        },
      };
    } catch (error) {
      console.error('Error fetching new leads:', error);
      return reply.status(500).send({ error: 'Failed to fetch new leads' });
    }
  });

  // POST /api/chat/show_action_items - Get action items and mark as viewed
  fastify.post('/api/chat/show_action_items', async (request, reply) => {
    const { user_id } = request.body as { user_id: string };

    if (!user_id) {
      return reply.status(400).send({ error: 'user_id is required' });
    }

    try {
      // Get action items
      const { data: insights } = await supabase
        .from('insights')
        .select('*')
        .eq('user_id', user_id)
        .eq('insight_type', 'action_item')
        .eq('is_new_for_user', true)
        .order('created_at', { ascending: false });

      // Mark as viewed
      if (insights && insights.length > 0) {
        await supabase
          .from('insights')
          .update({ is_new_for_user: false })
          .eq('user_id', user_id)
          .eq('insight_type', 'action_item')
          .eq('is_new_for_user', true);
      }

      // Return assistant-ui tool call format
      return {
        type: 'tool_call',
        tool_name: 'ActionItemListComponent',
        parameters: {
          actionItems: insights || [],
          onViewEmail: (emailId: string) => `/show_email ${emailId}`,
        },
      };
    } catch (error) {
      console.error('Error fetching action items:', error);
      return reply.status(500).send({ error: 'Failed to fetch action items' });
    }
  });

  // POST /api/chat/show_urgent_followups - Get urgent follow-ups and mark as viewed
  fastify.post('/api/chat/show_urgent_followups', async (request, reply) => {
    const { user_id } = request.body as { user_id: string };

    if (!user_id) {
      return reply.status(400).send({ error: 'user_id is required' });
    }

    try {
      // Get urgent follow-ups
      const { data: insights } = await supabase
        .from('insights')
        .select('*')
        .eq('user_id', user_id)
        .eq('insight_type', 'urgent_follow_up')
        .eq('is_new_for_user', true)
        .order('created_at', { ascending: false });

      // Mark as viewed
      if (insights && insights.length > 0) {
        await supabase
          .from('insights')
          .update({ is_new_for_user: false })
          .eq('user_id', user_id)
          .eq('insight_type', 'urgent_follow_up')
          .eq('is_new_for_user', true);
      }

      // Return assistant-ui tool call format
      return {
        type: 'tool_call',
        tool_name: 'UrgentFollowupListComponent',
        parameters: {
          urgentFollowups: insights || [],
          onViewEmail: (emailId: string) => `/show_email ${emailId}`,
        },
      };
    } catch (error) {
      console.error('Error fetching urgent follow-ups:', error);
      return reply.status(500).send({ error: 'Failed to fetch urgent follow-ups' });
    }
  });

  // POST /api/chat/message - Handle chat messages and commands
  fastify.post('/api/chat/message', {
    schema: {
      body: {
        type: 'object',
        required: ['userId', 'fullHistory'],
        properties: {
          userId: { type: 'string' },
          fullHistory: { type: 'array' },
        },
      },
    },
  }, async (request: FastifyRequest<{ Body: ChatMessagePayload }>, reply) => {
    try {
      const { userId, fullHistory } = request.body as ChatMessagePayload;
      // Use the imported supabase instance

      if (!fullHistory || fullHistory.length === 0) {
        request.log.error('[MCP AGENT] Received empty or no history from client.');
        return reply.status(400).send({ 
          role: 'assistant', 
          content: [{ type: 'text', text: { value: "Error: No message history received." } }] 
        });
      }

      // The conversationHistory for Gemini is the fullHistory from the client
      let conversationHistory: GeminiContent[] = fullHistory;
      const lastUserMessageText = conversationHistory[conversationHistory.length - 1]?.parts?.[0]?.text || "[User message not found]";
      request.log.info({ msg: `[MCP AGENT] User (${userId}) says (latest): ${lastUserMessageText}`, historyLength: conversationHistory.length });

      let keepProcessing = true;
      let maxTurns = 3; // Limit tool call loops to prevent runaway execution
      let currentTurn = 0;
      let finalResponseForClient = null;

      while (keepProcessing && currentTurn < maxTurns) {
        currentTurn++;
        request.log.info({ msg: `[MCP AGENT] Agent Turn ${currentTurn}. Calling Gemini.`, historySoFar: JSON.stringify(conversationHistory.slice(-3)) }); // Log last 3 messages

        // --- Call Gemini with current history and tools ---
        const geminiResponse: ParsedGeminiResponse = await callGemini(
          conversationHistory,
          availableMcpTools
        );

        if (geminiResponse.text) {
          request.log.info({ msg: '[MCP AGENT] Gemini responded with text.', text: geminiResponse.text });
          conversationHistory.push({ role: 'model', parts: [{ text: geminiResponse.text }] });
          
          let assistantResponsePayload: any = { 
            role: 'assistant', 
            content: [{ type: 'text', text: { value: geminiResponse.text } }] 
          };

          // Check if the PREVIOUS model turn was a functionCall for a specific tool
          // And if the turn BEFORE that (the functionResponse) contained actual data
          if (conversationHistory.length >= 3) { // Need at least user, model (fnCall), function (fnResponse), model (text)
            const modelTurnRequestingTool = conversationHistory[conversationHistory.length - 3]; // Model asking for tool
            const functionTurnProvidingData = conversationHistory[conversationHistory.length - 2]; // Tool providing data

            if (modelTurnRequestingTool?.role === 'model' && modelTurnRequestingTool.parts?.[0]?.functionCall &&
                functionTurnProvidingData?.role === 'function' && functionTurnProvidingData.parts?.[0]?.functionResponse) {
              
              const calledToolName = modelTurnRequestingTool.parts[0].functionCall.name;
              const toolRawData = functionTurnProvidingData.parts[0].functionResponse.response.content;

              if (calledToolName === getNewLeadsToolDefinition.name && Array.isArray(toolRawData) && toolRawData.length > 0) {
                request.log.info('[MCP AGENT] Attaching frontend tool_call for display_new_leads to Gemini text response.');
                assistantResponsePayload.tool_calls = [{
                  id: `frontend_tool_${Date.now()}`, type: 'function',
                  function: { name: 'display_lead_list', arguments: JSON.stringify({ leads: toolRawData }) }
                }];
              } else if (calledToolName === getActionItemsToolDefinition.name && Array.isArray(toolRawData) && toolRawData.length > 0) {
                request.log.info('[MCP AGENT] Attaching frontend tool_call for display_action_items to Gemini text response.');
                assistantResponsePayload.tool_calls = [{
                  id: `frontend_tool_${Date.now()}`, type: 'function',
                  function: { name: 'display_action_item_list', arguments: JSON.stringify({ actionItems: toolRawData }) }
                }];
              } else if (calledToolName === getUrgentFollowupsToolDefinition.name && Array.isArray(toolRawData) && toolRawData.length > 0) {
                request.log.info('[MCP AGENT] Attaching frontend tool_call for display_urgent_followups to Gemini text response.');
                assistantResponsePayload.tool_calls = [{
                  id: `frontend_tool_${Date.now()}`, type: 'function',
                  function: { name: 'display_urgent_followup_list', arguments: JSON.stringify({ urgentFollowups: toolRawData }) }
                }];
              }
            }
          }
          
          finalResponseForClient = assistantResponsePayload;
          keepProcessing = false; // Text response (even with tool_call) means end of this processing sequence
          break; 

        } else if (geminiResponse.functionCall) {
          const fnCall = geminiResponse.functionCall;
          request.log.info({ msg: `[MCP AGENT] Gemini wants to call tool: ${fnCall.name}`, args: fnCall.args });
          // Append the model's request to call a function to the history
          conversationHistory.push({ role: 'model', parts: [{ functionCall: fnCall }] });

          let toolResultData: any; // To store the actual data returned by your function
          let toolFunctionFoundAndExecuted = true;

          try {
            if (fnCall.name === getNewLeadsToolDefinition.name) {
              // Note: Gemini provides args as an object, e.g., fnCall.args.limit
              // Our get_new_leads doesn't take LLM-provided args yet, but could be extended.
              toolResultData = await get_new_leads(supabase, userId);
            } else if (fnCall.name === getActionItemsToolDefinition.name) {
              // const castedArgs = fnCall.args as { contact_name?: string }; // If get_action_items took args
              toolResultData = await get_action_items(supabase, userId /*, castedArgs */);
            } else if (fnCall.name === getUrgentFollowupsToolDefinition.name) {
              toolResultData = await get_urgent_followups(supabase, userId);
            } else {
              toolFunctionFoundAndExecuted = false;
              request.log.warn({ msg: `[MCP AGENT] Unknown tool requested by Gemini: ${fnCall.name}` });
              toolResultData = { error: `Tool ${fnCall.name} not found.` };
            }
          } catch (toolError: any) {
            request.log.error({ msg: `[MCP AGENT] Error executing tool ${fnCall.name}`, error: toolError.message, stack: toolError.stack });
            toolResultData = { error: `Error executing tool ${fnCall.name}: ${toolError.message}` };
            // If tool execution fails, we might want to stop processing (keepProcessing = false)
            // and inform the user directly, or let Gemini try to explain.
            // For now, we'll send this error back to Gemini.
          }

          // Append the function's response to the history for Gemini's next turn
          conversationHistory.push({
            role: 'function', // This is the role for tool responses
            parts: [{ functionResponse: { name: fnCall.name, response: { content: toolResultData } } }] // Gemini expects response.content
          });

          if (!toolFunctionFoundAndExecuted) {
            // If tool wasn't found, we probably shouldn't continue the loop with Gemini.
            // Let's form a final response.
            finalResponseForClient = { role: 'assistant', content: [{ type: 'text', text: { value: `I tried to use a tool called '${fnCall.name}' but I couldn't find it.` } }] };
            keepProcessing = false; // Stop the loop
          }
          // If toolFunctionFoundAndExecuted is true, the loop will continue, and Gemini will be called again with the tool's result.
          // The next iteration of the loop will get Gemini's textual summary of the tool result.
          // That text will be caught by the `if (geminiResponse.text)` block.

        } else {
          request.log.warn('[MCP AGENT] Gemini response was not text or function call. Ending processing.');
          finalResponseForClient = { role: 'assistant', content: [{ type: 'text', text: { value: "I'm not sure how to proceed with that." } }] };
          keepProcessing = false;
          break;
        }
      } // End of while loop

      if (!finalResponseForClient) {
        request.log.error('[MCP AGENT] Loop finished without a final response for client.');
        finalResponseForClient = { role: 'assistant', content: [{ type: 'text', text: { value: "Something went wrong processing your request." } }] };
      }
      
      return reply.send(finalResponseForClient);

    } catch (error: any) {
      // Keep your existing catch block
      request.log.error({ msg: '[MCP AGENT] Critical error in chat handler', error: error.message, stack: error.stack });
      return reply.status(500).send({
        role: 'assistant',
        content: [{ type: 'text', text: { value: `Sorry, a critical error occurred: ${error.message}` } }],
      });
    }
  });


} 