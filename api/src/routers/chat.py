# api/src/routers/chat.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any, Optional 
import logging
import json
import time
import uuid

# Corrected imports based on your Python project structure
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
    UrgentFollowupSchema
)
from ..llm.gemini_client import call_gemini, ParsedGeminiResponse
from ..llm.tool_registry import ALL_MCP_TOOL_DEFINITIONS, MCP_TOOL_IMPLEMENTATIONS
from ..core.database import get_supabase_client
from supabase import Client as SupabaseClient

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat MCP Agent"],
)

MAX_AGENT_TURNS = 3  # Max number of LLM <-> Tool iterations in one user request

# Placeholder for actual conversation history DB functions (develop these later)
async def load_persisted_history(thread_id: str, user_id: str, db: SupabaseClient) -> List[GeminiContent]:
    logger.info(f"Placeholder: Would load history for thread {thread_id}, user {user_id}")
    return []  # Return empty for now, client sends full history

async def save_persisted_turn(thread_id: str, user_id: str, user_part: GeminiPart, assistant_parts: List[GeminiPart], db: SupabaseClient):
    logger.info(f"Placeholder: Would save turn for thread {thread_id}, user {user_id}")
    # Logic to save to Supabase 'thread_messages' table
    pass

@router.post("/message", response_model=ChatMessageResponse)
async def handle_chat_message(
    payload: ChatMessageRequest,  # Pydantic model for request body
    supabase: SupabaseClient = Depends(get_supabase_client)  # Dependency injection
):
    user_id = payload.userId
    client_full_history = payload.fullHistory
    # thread_id = payload.threadId  # For later use with persistent threads
    
    if not client_full_history or len(client_full_history) == 0:
        logger.error(f"User {user_id}: Received empty or no history from client.")
        raise HTTPException(status_code=400, detail="Message history cannot be empty.")

    # The conversation_history for Gemini is the fullHistory from the client
    # Ensure it's correctly formatted as List[GeminiContent] by Pydantic
    conversation_history: List[GeminiContent] = client_full_history
    
    latest_user_message_text = ""
    if conversation_history and conversation_history[-1].role == 'user' and conversation_history[-1].parts:
        latest_user_message_text = conversation_history[-1].parts[0].text or ""

    logger.info(f"[MCP AGENT] User ({user_id}) says (latest): '{latest_user_message_text}'. History length: {len(conversation_history)}")

    final_response_for_client: Optional[ChatMessageResponse] = None  # Initialize with Pydantic model

    try:
        current_turn_count = 0
        # conversation_history is already initialized from client_full_history

        while current_turn_count < MAX_AGENT_TURNS:
            current_turn_count += 1
            logger.info(f"[MCP AGENT] Turn {current_turn_count}/{MAX_AGENT_TURNS}. Calling Gemini with {len(conversation_history)} history items.")
            if logger.isEnabledFor(logging.DEBUG):  # Avoid expensive ops if not debug
                logger.debug(f"History snippet for Gemini: {[msg.model_dump(exclude_none=True, mode='json') for msg in conversation_history[-3:]]}")

            gemini_response: ParsedGeminiResponse = await call_gemini(  # from llm.gemini_client
                history=conversation_history,
                tools=ALL_MCP_TOOL_DEFINITIONS  # from llm.tool_registry
            )
            logger.debug(f"Parsed Gemini response: {gemini_response.model_dump_json(indent=2, exclude_none=True)}")

            model_response_parts_for_history: List[GeminiPart] = []
            
            if gemini_response.text is not None:  # Check explicitly for None
                logger.info(f"[MCP AGENT] Gemini responded with text: '{gemini_response.text[:100]}...'")
                model_response_parts_for_history.append(GeminiPart(text=gemini_response.text))
            
            if gemini_response.tool_calls:
                logger.info(f"[MCP AGENT] Gemini requested {len(gemini_response.tool_calls)} tool(s).")
                for tc in gemini_response.tool_calls:
                     # This is the tool_call the LLM wants our backend to execute
                    model_response_parts_for_history.append(GeminiPart(functionCall=GeminiFunctionCall(name=tc.name, args=tc.args)))
            
            if not model_response_parts_for_history:
                logger.warn("[MCP AGENT] Gemini response had neither text nor tool_calls. Assuming empty text response from model.")
                model_response_parts_for_history.append(GeminiPart(text=""))  # Add empty text part for model's turn

            conversation_history.append(GeminiContent(role="model", parts=model_response_parts_for_history))

            # If Gemini gave a text response AND NO tool calls, this is the final answer for this user message.
            if gemini_response.text is not None and not gemini_response.tool_calls:
                logger.info("[MCP AGENT] Gemini provided direct text response. Ending agent loop.")
                
                # --- HYBRID UI TRIGGER LOGIC (after Gemini's text, decide if frontend UI needed) ---
                # This checks if the *previous sequence* was a successful tool call that Gemini is NOW summarizing.
                display_instruction_for_frontend: Optional[FrontendDisplayInstruction] = None
                if len(conversation_history) >= 3:  # Need User -> Model(tool_req) -> Function(tool_resp) -> Model(this_text_summary)
                    model_turn_requesting_tool = conversation_history[-3]  # The turn where model asked for a tool
                    function_turn_providing_data = conversation_history[-2]  # The turn with tool's data

                    if (model_turn_requesting_tool.role == 'model' and model_turn_requesting_tool.parts[0].functionCall and
                        function_turn_providing_data.role == 'function' and function_turn_providing_data.parts[0].functionResponse):
                        
                        called_tool_name = model_turn_requesting_tool.parts[0].functionCall.name
                        # data from tool is in function_turn_providing_data.parts[0].functionResponse.response["content"]
                        tool_data_from_function_response = function_turn_providing_data.parts[0].functionResponse.response.get("content")

                        if called_tool_name == "get_new_leads" and isinstance(tool_data_from_function_response, list) and tool_data_from_function_response:
                            logger.info("[MCP AGENT] Attaching display_instruction for LeadListComponent.")
                            leads_for_frontend = [LeadSchema.model_validate(item) for item in tool_data_from_function_response]
                            display_instruction_for_frontend = FrontendDisplayInstruction(component_name='LeadListComponent', data=leads_for_frontend)
                        elif called_tool_name == "get_action_items" and isinstance(tool_data_from_function_response, list) and tool_data_from_function_response:
                            logger.info("[MCP AGENT] Attaching display_instruction for ActionItemListComponent.")
                            items_for_frontend = [ActionItemSchema.model_validate(item) for item in tool_data_from_function_response]
                            display_instruction_for_frontend = FrontendDisplayInstruction(component_name='ActionItemListComponent', data=items_for_frontend)
                        elif called_tool_name == "get_urgent_followups" and isinstance(tool_data_from_function_response, list) and tool_data_from_function_response:
                            logger.info("[MCP AGENT] Attaching display_instruction for UrgentFollowupListComponent.")
                            followups_for_frontend = [UrgentFollowupSchema.model_validate(item) for item in tool_data_from_function_response]
                            display_instruction_for_frontend = FrontendDisplayInstruction(component_name='UrgentFollowupListComponent', data=followups_for_frontend)
                        # Add similar for other tools that have frontend components
                # --- END OF HYBRID UI TRIGGER LOGIC ---

                final_response_for_client = ChatMessageResponse(
                    role="assistant",
                    content=[GeminiPart(text=gemini_response.text)],  # Final text from Gemini
                    display_instruction=display_instruction_for_frontend  # Optional instruction for frontend UI
                )
                break  # Exit while loop, we have the final answer

            elif gemini_response.tool_calls:  # Gemini wants us to execute tools
                function_response_parts_for_gemini: List[GeminiPart] = []
                
                for tool_call_request in gemini_response.tool_calls:
                    tool_name = tool_call_request.name
                    tool_args_from_llm = tool_call_request.args  # This is Dict[str, Any]
                    
                    logger.info(f"[MCP AGENT] Executing tool: '{tool_name}' with args: {tool_args_from_llm}")
                    if tool_name in MCP_TOOL_IMPLEMENTATIONS:
                        mcp_tool_function = MCP_TOOL_IMPLEMENTATIONS[tool_name]
                        tool_result_data = None  # Initialize
                        try:
                            tool_result_data = await mcp_tool_function(supabase, user_id, tool_args_from_llm)
                            logger.info(f"[MCP AGENT] Tool '{tool_name}' executed. Result snippet: {str(tool_result_data)[:200]}...")
                            function_response_parts_for_gemini.append(GeminiPart(
                                functionResponse=GeminiFunctionResponse(name=tool_name, response={"content": tool_result_data})
                            ))
                        except Exception as e_tool:
                            logger.error(f"[MCP AGENT] Error executing tool '{tool_name}': {e_tool}", exc_info=True)
                            function_response_parts_for_gemini.append(GeminiPart(
                                functionResponse=GeminiFunctionResponse(name=tool_name, response={"content": {"error": f"Error executing tool: {str(e_tool)}"}})
                            ))
                    else:
                        logger.warn(f"[MCP AGENT] Tool '{tool_name}' requested by LLM but not found in implementations.")
                        function_response_parts_for_gemini.append(GeminiPart(
                            functionResponse=GeminiFunctionResponse(name=tool_name, response={"content": {"error": f"Tool '{tool_name}' not implemented."}})
                        ))
                
                # Append all function responses to history for the next Gemini call
                conversation_history.append(GeminiContent(role="function", parts=function_response_parts_for_gemini))
                # Loop continues: Gemini will now get the tool results in the next call.
            
            else:  # Gemini gave neither text nor any tool_calls
                logger.warn("[MCP AGENT] Gemini response was empty or unhandled. Ending agent loop.")
                final_response_for_client = ChatMessageResponse(
                    role='assistant',
                    content=[GeminiPart(text="I encountered an issue and cannot respond right now.")]
                )
                break  # Exit while loop
        
        # After loop (either broke early or max_turns reached)
        if not final_response_for_client:
            logger.error("[MCP AGENT] Agent loop completed without generating a final response for the user.")
            final_response_for_client = ChatMessageResponse(
                role='assistant',
                content=[GeminiPart(text="I'm sorry, I couldn't complete your request fully after several steps.")]
            )

        # TODO: Save relevant parts of `conversation_history` to your persistent thread store
        # e.g., latest user message and `final_response_for_client`
        # await save_persisted_turn(payload.threadId, user_id, conversation_history[0], final_response_for_client, supabase); // If history[0] was user
        
        logger.info(f"[MCP AGENT] Sending final API response to client: {final_response_for_client.model_dump_json(exclude_none=True, indent=2)}")
        return final_response_for_client

    except Exception as e:
        logger.error(f"[MCP AGENT] Critical error in chat handler for user {user_id}: {e}", exc_info=True)
        # Return a ChatMessageResponse-compatible error
        # Ensure ChatMessageResponse can represent this, or raise HTTPException
        return ChatMessageResponse(
            role="assistant",
            content=[GeminiPart(text=f"Sorry, a critical error occurred on the server: {str(e)}")]
        )

@router.get("/history")
async def get_chat_history():
    """
    Get conversation history (placeholder for future implementation)
    """
    return {
        "conversations": [],
        "message": "Conversation history not yet implemented"
    } 