import 'dotenv/config';
export interface GeminiRequest {
    prompt: string;
    maxTokens?: number;
    temperature?: number;
}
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
export declare function callGeminiSimple(req: GeminiRequest): Promise<string>;
export declare function callGeminiMcp(conversationHistory: GeminiContent[], availableTools?: any[]): Promise<ParsedGeminiResponse>;
export declare function callGemini(req: GeminiRequest): Promise<string>;
export declare function callGemini(conversationHistory: GeminiContent[], availableTools?: any[]): Promise<ParsedGeminiResponse>;
//# sourceMappingURL=gemini.d.ts.map