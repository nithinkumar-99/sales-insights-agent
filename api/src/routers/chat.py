# api/src/routers/chat.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
import logging

from ..schemas import (
    ChatMessageRequest,
    ChatMessageResponse,
    GeminiContent,
    GeminiPart,
    GeminiFunctionCall,
    GeminiFunctionResponse,
    FrontendDisplayInstruction,
    LeadSchema,
    ActionItemSchema,
    UrgentFollowupSchema,
    ParsedGeminiResponse
)
from ..llm.gemini_client import call_gemini
from ..llm.tool_registry import ALL_MCP_TOOL_DEFINITIONS, MCP_TOOL_IMPLEMENTATIONS
from ..core.database import get_supabase_client
from supabase import Client as SupabaseClient

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat MCP Agent"],
)

MAX_AGENT_TURNS = 5  # Max number of LLM <-> Tool iterations

@router.post("/message", response_model=ChatMessageResponse)
async def handle_chat_message(
    payload: ChatMessageRequest,
    supabase: SupabaseClient = Depends(get_supabase_client)
):
    user_id = payload.userId
    conversation_history: List[GeminiContent] = payload.fullHistory
    
    if not conversation_history:
        logger.error(f"User {user_id}: Received empty history from client.")
        raise HTTPException(status_code=400, detail="Message history cannot be empty.")

    latest_user_message = conversation_history[-1].parts[0].text if conversation_history[-1].role == 'user' else ""
    logger.info(f"[MCP AGENT] User ({user_id}) says: '{latest_user_message[:100]}...'. History length: {len(conversation_history)}")

    for turn in range(MAX_AGENT_TURNS):
        logger.info(f"[MCP AGENT] Turn {turn + 1}")
        
        try:
            gemini_response = await call_gemini(
                history=conversation_history,
                tools=ALL_MCP_TOOL_DEFINITIONS
            )
        except Exception as e:
            logger.error(f"Gemini API call failed: {e}", exc_info=True)
            raise HTTPException(status_code=500, detail=f"Failed to communicate with AI model: {e}")
        
        model_parts = []
        if gemini_response.text:
            model_parts.append(GeminiPart(text=gemini_response.text))
        if gemini_response.tool_calls:
            for tc in gemini_response.tool_calls:
                model_parts.append(GeminiPart(functionCall=GeminiFunctionCall(name=tc.name, args=tc.args)))
        
        conversation_history.append(GeminiContent(role="model", parts=model_parts))

        if gemini_response.tool_calls:
            logger.info(f"Executing {len(gemini_response.tool_calls)} tool(s).")
            function_response_parts = []
            for tool_call in gemini_response.tool_calls:
                tool_function = MCP_TOOL_IMPLEMENTATIONS.get(tool_call.name)
                if tool_function:
                    try:
                        result = await tool_function(supabase, user_id, tool_call.args)
                        function_response_parts.append(GeminiPart(functionResponse=GeminiFunctionResponse(name=tool_call.name, response={"content": result})))
                    except Exception as e:
                        logger.error(f"Tool {tool_call.name} failed: {e}", exc_info=True)
                        function_response_parts.append(GeminiPart(functionResponse=GeminiFunctionResponse(name=tool_call.name, response={"content": {"error": str(e)}})))
                else:
                    logger.warning(f"Tool {tool_call.name} not found.")
            conversation_history.append(GeminiContent(role="function", parts=function_response_parts))
            continue

        if gemini_response.text is not None:
            logger.info("Final response generated.")
            return ChatMessageResponse(role="assistant", content=[GeminiPart(text=gemini_response.text)])

    raise HTTPException(status_code=500, detail="Agent could not produce a response.")

@router.get("/history")
async def get_chat_history():
    """Get chat history - placeholder endpoint"""
    return {"message": "Chat history endpoint - to be implemented"} 