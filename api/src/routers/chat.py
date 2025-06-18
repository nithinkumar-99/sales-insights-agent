# api/src/routers/chat.py
from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
import logging
import uuid
from datetime import datetime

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

MAX_AGENT_TURNS = 10

# Enhanced system instructions for better context
SYSTEM_INSTRUCTIONS = """You are a Sales Insights Agent, an AI assistant specialized in helping sales professionals manage their pipeline, track leads, follow up on opportunities, and make data-driven decisions.

## Your Core Capabilities:
- **Lead Management**: Identify, qualify, and track potential customers
- **Email Intelligence**: Analyze communications for insights and opportunities  
- **Action Item Tracking**: Monitor tasks, deadlines, and priorities across projects
- **Follow-up Management**: Ensure timely responses to urgent communications
- **Sales Analytics**: Provide data-driven insights for better decision making

## Your Communication Style:
- Be professional yet conversational
- Provide actionable insights and specific recommendations
- Use clear, structured responses with bullet points when appropriate
- Always prioritize the most urgent and high-value items first

## When Summarizing Action Items and Priorities:
1. **Structure your response clearly** with sections like:
   - **High Priority** (urgent, time-sensitive items)
   - **Medium Priority** (important but not urgent)
   - **Follow-ups Required** (items needing immediate attention)

2. **Include specific details** such as:
   - Due dates and deadlines
   - Contact names and companies
   - Urgency scores (1-10 scale)
   - Specific next actions required

3. **Prioritize by business impact** - focus on revenue-generating activities, client relationships, and time-sensitive opportunities first.

You have access to tools that can retrieve current data about leads, action items, and follow-ups. Always use these tools to provide accurate, up-to-date information rather than making assumptions.

Remember: Your goal is to help sales professionals be more productive, organized, and successful in their sales activities."""

async def ensure_conversation_exists(supabase: SupabaseClient, user_id: str, thread_id: Optional[str] = None) -> str:
    """
    Ensures a conversation exists for the user. Creates one if needed.
    Returns the conversation ID.
    """
    if thread_id:
        # Check if the conversation exists
        result = supabase.table("conversations").select("id").eq("id", thread_id).eq("user_id", user_id).execute()
        if result.data:
            return thread_id
        else:
            logger.warning(f"[Chat] Conversation {thread_id} not found, creating new one")
    
    # Create a new conversation
    conversation_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    result = supabase.table("conversations").insert({
        "id": conversation_id,
        "user_id": user_id,
        "title": "New Conversation",
        "last_message_at": now,
        "created_at": now,
        "updated_at": now
    }).execute()
    
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create conversation")
    
    logger.info(f"[Chat] Created new conversation: {conversation_id}")
    return conversation_id

async def store_message(supabase: SupabaseClient, conversation_id: str, role: str, content: str) -> str:
    """
    Stores a message in the database and updates conversation timestamp.
    Returns the message ID.
    """
    message_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    # Insert message
    msg_result = supabase.table("messages").insert({
        "id": message_id,
        "conversation_id": conversation_id,
        "role": role,
        "content": content,
        "created_at": now
    }).execute()
    
    if not msg_result.data:
        raise HTTPException(status_code=500, detail="Failed to store message")
    
    # Update conversation last_message_at
    supabase.table("conversations").update({
        "last_message_at": now,
        "updated_at": now
    }).eq("id", conversation_id).execute()
    
    logger.info(f"[Chat] Stored {role} message: {message_id}")
    return message_id

async def generate_conversation_title(supabase: SupabaseClient, conversation_id: str, user_id: str):
    """
    Generates an AI-powered conversation title based on the first few messages.
    """
    try:
        # Get the first 4 messages from the conversation
        messages_result = supabase.table("messages").select("role, content").eq("conversation_id", conversation_id).order("created_at").limit(4).execute()
        
        if not messages_result.data or len(messages_result.data) < 4:
            return  # Not enough messages for title generation
        
        # Create context from messages
        context_messages = []
        for msg in messages_result.data:
            role_name = "User" if msg["role"] == "user" else "Assistant"
            context_messages.append(f"{role_name}: {msg['content'][:200]}")  # Limit length
        
        conversation_context = "\n".join(context_messages)
        
        title_prompt = f"""Based on this conversation, generate a concise title (3-7 words maximum) that captures the main topic. Do not use quotes or special formatting, just return the title:

{conversation_context}

Title:"""
        
        # Call Gemini to generate title
        title_response = await call_gemini(
            history=[GeminiContent(role="user", parts=[GeminiPart(text=title_prompt)])],
            tools=[],  # No tools needed for title generation
            temperature=0.3,  # Lower temperature for more consistent titles
            max_output_tokens=50
        )
        
        if title_response.text:
            generated_title = title_response.text.strip().replace('"', '').replace("'", "").replace("Title:", "").strip()
            
            # Limit title length and ensure it's not empty
            if generated_title and len(generated_title) > 3:
                generated_title = generated_title[:50]  # Max 50 characters
                
                # Update conversation title
                supabase.table("conversations").update({
                    "title": generated_title,
                    "updated_at": datetime.utcnow().isoformat()
                }).eq("id", conversation_id).execute()
                
                logger.info(f"[Chat] Generated title for conversation {conversation_id}: {generated_title}")
    
    except Exception as e:
        logger.error(f"[Chat] Failed to generate conversation title: {e}")
        # Don't raise exception as this is a background operation

def create_enhanced_conversation_history(original_history: List[GeminiContent]) -> List[GeminiContent]:
    """
    Enhances the conversation history by adding system context to the first user message.
    This is the proper way to handle system instructions in Gemini.
    """
    if not original_history:
        return original_history
    
    enhanced_history = []
    
    # Find the first user message and prepend system instructions
    first_user_found = False
    for content in original_history:
        if content.role == "user" and not first_user_found:
            # Prepend system instructions to the first user message
            enhanced_parts = []
            
            # Add system instructions first
            enhanced_parts.append(GeminiPart(text=SYSTEM_INSTRUCTIONS + "\n\n"))
            
            # Then add the original user message parts
            enhanced_parts.extend(content.parts)
            
            enhanced_history.append(GeminiContent(
                role="user",
                parts=enhanced_parts
            ))
            first_user_found = True
        else:
            enhanced_history.append(content)
    
    return enhanced_history

def enhance_action_item_prompt(user_text: str) -> str:
    """
    Enhances action item summarization requests with better prompting.
    """
    # Check if this is an action item summarization request
    action_keywords = ["summarize today's top action", "top action items", "action items", "priorities"]
    
    if any(keyword in user_text.lower() for keyword in action_keywords):
        # Enhance the action item summarization prompt
        enhanced_prompt = f"""As a Sales Insights Agent, please provide a comprehensive summary of today's top action items and priorities.

**Instructions:**
1. Retrieve current action items and urgent follow-ups using available tools
2. Organize by priority level (High/Medium/Low) and urgency
3. Include specific details: due dates, contact names, companies, urgency scores
4. Focus on revenue-generating activities and client relationships first
5. Provide clear next steps for each item

**Original Request:** {user_text}

Please use your tools to gather the most current data and provide a well-structured response."""
        return enhanced_prompt
    
    return user_text

@router.post("/message")
async def handle_chat_message(
    request: ChatMessageRequest,
    supabase: SupabaseClient = Depends(get_supabase_client)
) -> ChatMessageResponse:
    """
    Handles chat messages with MCP tool integration, enhanced prompting, and automatic message storage.
    """
    logger.info(f"[Chat] Received message for user: {request.userId}")
    
    try:
        # Ensure conversation exists (create if needed)
        conversation_id = await ensure_conversation_exists(supabase, request.userId, request.threadId)
        
        # Extract the user's current message from the fullHistory (last user message)
        user_message = None
        if request.fullHistory:
            # Find the last user message in the history
            for content in reversed(request.fullHistory):
                if content.role == "user" and content.parts:
                    # Extract text from the last user message parts
                    text_parts = []
                    for part in content.parts:
                        if hasattr(part, 'text') and part.text:
                            # Skip system instructions that we added
                            if not part.text.startswith("You are a Sales Insights Agent"):
                                text_parts.append(part.text)
                    if text_parts:
                        user_message = " ".join(text_parts).strip()
                        break
        
        if user_message:
            # Store the user's message
            await store_message(supabase, conversation_id, "user", user_message)
        
        # Get the original conversation history
        original_history = request.fullHistory
        
        # Create enhanced conversation history with system context
        conversation_history = create_enhanced_conversation_history(original_history)
        
        # Enhance the user's message if it's an action item request
        if conversation_history and conversation_history[-1].role == "user":
            last_user_message = conversation_history[-1]
            if last_user_message.parts and last_user_message.parts[-1].text:
                enhanced_text = enhance_action_item_prompt(last_user_message.parts[-1].text)
                # Update the last part with enhanced text
                last_user_message.parts[-1].text = enhanced_text
        
        # Start the agent loop
        agent_turn_count = 0
        
        while agent_turn_count < MAX_AGENT_TURNS:
            agent_turn_count += 1
            logger.info(f"[Chat] Agent turn {agent_turn_count}")
            
            # Call Gemini with tools
            gemini_response = await call_gemini(
                history=conversation_history,
                tools=ALL_MCP_TOOL_DEFINITIONS,
                temperature=0.7,
                max_output_tokens=2048
            )
            
            # Add Gemini's response to conversation history
            response_parts = []
            if gemini_response.text:
                response_parts.append(GeminiPart(text=gemini_response.text))
            
            # Handle tool calls
            tool_responses = []
            if gemini_response.tool_calls:
                # First, add all function calls to response parts
                for tool_call in gemini_response.tool_calls:
                    response_parts.append(GeminiPart(
                        functionCall=GeminiFunctionCall(
                            name=tool_call.name,
                            args=tool_call.args
                        )
                    ))
                
                # Then execute all tools and collect responses
                for tool_call in gemini_response.tool_calls:
                    if tool_call.name in MCP_TOOL_IMPLEMENTATIONS:
                        try:
                            tool_result = await MCP_TOOL_IMPLEMENTATIONS[tool_call.name](
                                supabase, request.userId, tool_call.args
                            )
                            logger.info(f"[Chat] Tool {tool_call.name} returned {len(tool_result) if isinstance(tool_result, list) else 'data'}")
                        except Exception as e:
                            logger.error(f"[Chat] Tool {tool_call.name} failed: {e}")
                            tool_result = {"error": str(e)}
                        
                        # Collect function response
                        tool_responses.append(GeminiPart(
                            functionResponse=GeminiFunctionResponse(
                                name=tool_call.name,
                                response={"content": tool_result}
                            )
                        ))
                    else:
                        logger.warning(f"[Chat] Unknown tool: {tool_call.name}")
                        # Add error response for unknown tool
                        tool_responses.append(GeminiPart(
                            functionResponse=GeminiFunctionResponse(
                                name=tool_call.name,
                                response={"error": f"Unknown tool: {tool_call.name}"}
                            )
                        ))
            
            # Add Gemini's response to conversation history
            if response_parts:
                conversation_history.append(GeminiContent(
                    role="model",
                    parts=response_parts
                ))
            
            # Add function responses if any
            if tool_responses:
                conversation_history.append(GeminiContent(
                    role="user",
                    parts=tool_responses
                ))
            
            # If no tool calls, we're done
            if not gemini_response.tool_calls:
                break
        
        # Extract and store the final assistant response
        final_response_parts = []
        assistant_response_text = ""
        
        if conversation_history and conversation_history[-1].role == "model":
            final_response_parts = conversation_history[-1].parts
            
            # Extract text from response parts (excluding function calls)
            text_parts = []
            for part in final_response_parts:
                if hasattr(part, 'text') and part.text:
                    text_parts.append(part.text)
            
            assistant_response_text = " ".join(text_parts).strip()
        
        # Store the assistant's response if we have text content
        if assistant_response_text:
            await store_message(supabase, conversation_id, "assistant", assistant_response_text)
            
            # Check if we should generate a conversation title (after 4 messages)
            messages_count_result = supabase.table("messages").select("id", count="exact").eq("conversation_id", conversation_id).execute()
            if messages_count_result.count == 4:  # 2 user + 2 assistant messages
                # Generate title in background (don't wait for it)
                try:
                    await generate_conversation_title(supabase, conversation_id, request.userId)
                except Exception as e:
                    logger.error(f"[Chat] Title generation failed: {e}")
                    # Don't fail the request if title generation fails
        
        return ChatMessageResponse(
            role="assistant",
            content=final_response_parts,
            conversationId=conversation_id  # Return the actual conversation ID
        )
        
    except Exception as e:
        logger.error(f"[Chat] Error handling message: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error processing chat message: {str(e)}")

@router.get("/history")
async def get_chat_history():
    """Get chat history - placeholder endpoint"""
    return {"message": "Chat history endpoint - to be implemented"} 