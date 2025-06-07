/*  Google Gemini REST helper  */

import 'dotenv/config';
import axios, { AxiosInstance } from 'axios';

// Default model: Gemini 2.0 Flash (stable). Override in .env with GEMINI_MODEL.
const MODEL_ID = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash';

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/${MODEL_ID}:generateContent`;
const TOTAL_TOKENS_PER_DAY = 1_000_000;              //  rough budget cap
const DAILY_BUDGET_USD      = 60;

// Debug flag - set to true to use simplified payload for testing
const DEBUG_SIMPLE_PAYLOAD = process.env.GEMINI_DEBUG_SIMPLE === 'true';

let tokensToday = 0;

// ---- Minute-level rate limiter ---------------------------------
const MAX_REQS_PER_MIN   = 15;
let   reqsThisMinute     = 0;
let   minuteWindowStart  = Date.now();

async function rateLimit() {
  const now = Date.now();
  // Reset counter every 60 000 ms
  if (now - minuteWindowStart >= 60_000) {
    minuteWindowStart = now;
    reqsThisMinute    = 0;
  }
  if (reqsThisMinute >= MAX_REQS_PER_MIN) {
    const wait = 60_000 - (now - minuteWindowStart);
    console.warn(`Gemini RPM gate: waiting ${Math.ceil(wait/1000)}s`);
    await new Promise(r => setTimeout(r, wait));
    // After sleep, reset
    minuteWindowStart = Date.now();
    reqsThisMinute    = 0;
  }
  reqsThisMinute += 1;
}

// Guardrails for API usage - Flash preview is default model
function guardrails(tokensRequested: number) {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing');
  if (tokensToday + tokensRequested > TOTAL_TOKENS_PER_DAY)
    throw new Error('Daily token budget reached');
}

export interface GeminiRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

// MCP-compatible interfaces
export interface GeminiContent {
  role: 'user' | 'model' | 'function';
  parts: Array<{
    text?: string;
    functionCall?: {
      name: string;
      args: any;
    };
    functionResponse?: {
      name: string;
      response: {
        content: any;
      };
    };
  }>;
}

export interface ParsedGeminiResponse {
  text?: string;
  functionCall?: {
    name: string;
    args: any;
  };
}

// Internal implementation function
async function callGeminiInternal(
  reqOrHistory: GeminiRequest | GeminiContent[],
  availableTools?: any[]
): Promise<string | ParsedGeminiResponse> {
  // Handle backward compatibility - simple string request
  if (!Array.isArray(reqOrHistory)) {
    const req = reqOrHistory as GeminiRequest;
    guardrails(req.maxTokens ?? 512);

    const axiosClient: AxiosInstance = axios.create({
      baseURL: GEMINI_URL,
      params: { key: process.env.GEMINI_API_KEY },
      timeout: 20_000,
    });

    try {
      await rateLimit();   // 15-RPM cap
      
      const payload = {
        contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
        generationConfig: {
          maxOutputTokens: req.maxTokens ?? 512,
          temperature: req.temperature ?? 0.2,
          topP: 0.95,
        },
      };

      console.log('[callGeminiSimple] Sending payload to Gemini:', JSON.stringify(payload, null, 2));
      
      const { data } = await axiosClient.post('', payload);

      console.log('[callGeminiSimple] Received raw response from Gemini:', JSON.stringify(data, null, 2));

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      tokensToday += req.maxTokens ?? 0;
      return text;
    } catch (error: any) {
      console.error(`[callGeminiSimple] Error calling Gemini API. Status: ${error.response?.status}, Data: `, error.response?.data || error.message);
      
      if (error.response) {
        // The request was made and the server responded with a status code
        console.error('[callGeminiSimple] Gemini API Error Response Status:', error.response.status);
        console.error('[callGeminiSimple] Gemini API Error Response Data:', JSON.stringify(error.response.data, null, 2));
        console.error('[callGeminiSimple] Gemini API Error Response Headers:', JSON.stringify(error.response.headers, null, 2));
        throw new Error(`Gemini API Error: ${error.response.data?.error?.message || error.message} (Status: ${error.response.status})`);
      } else if (error.request) {
        // The request was made but no response was received
        console.error('[callGeminiSimple] Gemini API No Response:', error.request);
        throw new Error('Gemini API Error: No response received from Gemini.');
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('[callGeminiSimple] Gemini API Request Setup Error:', error.message);
        throw new Error(`Gemini API Error: ${error.message}`);
      }
    }
  }

  // Handle MCP-compatible request with conversation history and tools
  const conversationHistory = reqOrHistory as GeminiContent[];
  guardrails(1024); // Default token limit for MCP calls

  const axiosClient: AxiosInstance = axios.create({
    baseURL: GEMINI_URL,
    params: { key: process.env.GEMINI_API_KEY },
    timeout: 20_000,
  });

  try {
    await rateLimit();   // 15-RPM cap
    
    let requestBody: any;
    
    if (DEBUG_SIMPLE_PAYLOAD) {
      // Simplified payload for debugging - just send the last user message as text
      const lastUserMessage = conversationHistory
        .filter(msg => msg.role === 'user')
        .pop();
      const userText = lastUserMessage?.parts?.[0]?.text || 'hello';
      
      console.log('[callGeminiMcp] DEBUG MODE: Using simplified payload with text:', userText);
      
      requestBody = {
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.2,
          topP: 0.95,
        },
      };
    } else {
      // Normal MCP payload
      requestBody = {
        contents: conversationHistory,
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.2,
          topP: 0.95,
        },
      };

      // Add tools if provided
      if (availableTools && availableTools.length > 0) {
        requestBody.tools = [{
          functionDeclarations: availableTools
        }];
      }
    }

    console.log('[callGeminiMcp] Sending MCP payload to Gemini:', JSON.stringify(requestBody, null, 2));

    const { data } = await axiosClient.post('', requestBody);

    console.log('[callGeminiMcp] Received raw MCP response from Gemini:', JSON.stringify(data, null, 2));

    const candidate = data.candidates?.[0];
    if (!candidate) {
      throw new Error('No candidate response from Gemini');
    }

    const content = candidate.content;
    const parts = content?.parts || [];

    // Check if response contains a function call
    const functionCallPart = parts.find((part: any) => part.functionCall);
    if (functionCallPart) {
      console.log('[callGeminiMcp] Gemini returned function call:', JSON.stringify(functionCallPart, null, 2));
      return {
        functionCall: {
          name: functionCallPart.functionCall.name,
          args: functionCallPart.functionCall.args || {}
        }
      };
    }

    // Otherwise, return text response
    const textPart = parts.find((part: any) => part.text);
    if (textPart) {
      console.log('[callGeminiMcp] Gemini returned text response:', textPart.text);
      tokensToday += 1024; // Estimate token usage
      return {
        text: textPart.text
      };
    }

    throw new Error('No valid response content from Gemini');
  } catch (error: any) {
    console.error(`[callGeminiMcp] Error calling Gemini MCP API. Status: ${error.response?.status}, Data: `, error.response?.data || error.message);
    
    if (error.response) {
      // The request was made and the server responded with a status code
      console.error('[callGeminiMcp] Gemini MCP API Error Response Status:', error.response.status);
      console.error('[callGeminiMcp] Gemini MCP API Error Response Data:', JSON.stringify(error.response.data, null, 2));
      console.error('[callGeminiMcp] Gemini MCP API Error Response Headers:', JSON.stringify(error.response.headers, null, 2));
      throw new Error(`Gemini MCP API Error: ${error.response.data?.error?.message || error.message} (Status: ${error.response.status})`);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('[callGeminiMcp] Gemini MCP API No Response:', error.request);
      throw new Error('Gemini MCP API Error: No response received from Gemini.');
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('[callGeminiMcp] Gemini MCP API Request Setup Error:', error.message);
      throw new Error(`Gemini MCP API Error: ${error.message}`);
    }
  }
}

// Exported functions calling the internal implementation
export async function callGeminiSimple(req: GeminiRequest): Promise<string> {
  return callGeminiInternal(req) as Promise<string>;
}

export async function callGeminiMcp(
  conversationHistory: GeminiContent[],
  availableTools?: any[]
): Promise<ParsedGeminiResponse> {
  return callGeminiInternal(conversationHistory, availableTools) as Promise<ParsedGeminiResponse>;
}

// Unified callGemini function with overloads for backward compatibility
export async function callGemini(req: GeminiRequest): Promise<string>;
export async function callGemini(
  conversationHistory: GeminiContent[],
  availableTools?: any[]
): Promise<ParsedGeminiResponse>;
export async function callGemini(
  reqOrHistory: GeminiRequest | GeminiContent[],
  availableTools?: any[]
): Promise<string | ParsedGeminiResponse> {
  return callGeminiInternal(reqOrHistory, availableTools);
}