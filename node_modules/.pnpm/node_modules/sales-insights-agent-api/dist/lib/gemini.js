/*  Google Gemini REST helper  */
import 'dotenv/config';
import axios from 'axios';
// Default model: Gemini 2.0 Flash (stable). Override in .env with GEMINI_MODEL.
const MODEL_ID = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/${MODEL_ID}:generateContent`;
const TOTAL_TOKENS_PER_DAY = 1_000_000; //  rough budget cap
const DAILY_BUDGET_USD = 60;
let tokensToday = 0;
// ---- Minute-level rate limiter ---------------------------------
const MAX_REQS_PER_MIN = 15;
let reqsThisMinute = 0;
let minuteWindowStart = Date.now();
async function rateLimit() {
    const now = Date.now();
    // Reset counter every 60 000 ms
    if (now - minuteWindowStart >= 60_000) {
        minuteWindowStart = now;
        reqsThisMinute = 0;
    }
    if (reqsThisMinute >= MAX_REQS_PER_MIN) {
        const wait = 60_000 - (now - minuteWindowStart);
        console.warn(`Gemini RPM gate: waiting ${Math.ceil(wait / 1000)}s`);
        await new Promise(r => setTimeout(r, wait));
        // After sleep, reset
        minuteWindowStart = Date.now();
        reqsThisMinute = 0;
    }
    reqsThisMinute += 1;
}
// Guardrails for API usage - Flash preview is default model
function guardrails(tokensRequested) {
    if (!process.env.GEMINI_API_KEY)
        throw new Error('GEMINI_API_KEY missing');
    if (tokensToday + tokensRequested > TOTAL_TOKENS_PER_DAY)
        throw new Error('Daily token budget reached');
}
// Implementation
export async function callGemini(reqOrHistory, availableTools) {
    // Handle backward compatibility - simple string request
    if (!Array.isArray(reqOrHistory)) {
        const req = reqOrHistory;
        guardrails(req.maxTokens ?? 512);
        const axiosClient = axios.create({
            baseURL: GEMINI_URL,
            params: { key: process.env.GEMINI_API_KEY },
            timeout: 20_000,
        });
        try {
            await rateLimit(); // 15-RPM cap
            const { data } = await axiosClient.post('', {
                contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
                generationConfig: {
                    maxOutputTokens: req.maxTokens ?? 512,
                    temperature: req.temperature ?? 0.2,
                    topP: 0.95,
                },
            });
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            tokensToday += req.maxTokens ?? 0;
            return text;
        }
        catch (err) {
            console.error('Gemini call failed', err?.response?.data ?? err);
            throw err;
        }
    }
    // Handle MCP-compatible request with conversation history and tools
    const conversationHistory = reqOrHistory;
    guardrails(1024); // Default token limit for MCP calls
    const axiosClient = axios.create({
        baseURL: GEMINI_URL,
        params: { key: process.env.GEMINI_API_KEY },
        timeout: 20_000,
    });
    try {
        await rateLimit(); // 15-RPM cap
        const requestBody = {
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
        const { data } = await axiosClient.post('', requestBody);
        const candidate = data.candidates?.[0];
        if (!candidate) {
            throw new Error('No candidate response from Gemini');
        }
        const content = candidate.content;
        const parts = content?.parts || [];
        // Check if response contains a function call
        const functionCallPart = parts.find((part) => part.functionCall);
        if (functionCallPart) {
            return {
                functionCall: {
                    name: functionCallPart.functionCall.name,
                    args: functionCallPart.functionCall.args || {}
                }
            };
        }
        // Otherwise, return text response
        const textPart = parts.find((part) => part.text);
        if (textPart) {
            tokensToday += 1024; // Estimate token usage
            return {
                text: textPart.text
            };
        }
        throw new Error('No valid response content from Gemini');
    }
    catch (err) {
        console.error('Gemini MCP call failed', err?.response?.data ?? err);
        throw err;
    }
}
//# sourceMappingURL=gemini.js.map