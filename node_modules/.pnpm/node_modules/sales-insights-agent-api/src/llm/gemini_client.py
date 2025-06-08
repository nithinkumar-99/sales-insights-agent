# api/src/llm/gemini_client.py
import google.generativeai as genai
import logging
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

try:
    from ..core.config import settings  # Relative import for settings
    from ..schemas import GeminiContent, GeminiFunctionCall, GeminiPart  # Assuming these are in schemas.py
except ImportError:
    # Fallback for direct execution
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from core.config import settings
    from schemas import GeminiContent, GeminiFunctionCall, GeminiPart

logger = logging.getLogger(__name__)
logging.basicConfig(level=settings.LOG_LEVEL.upper())  # Configure logging level

# Configure the Gemini client with the API key
try:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    logger.info("Google Generative AI client configured successfully.")
except Exception as e:
    logger.error(f"Error configuring Google Generative AI client: {e}", exc_info=True)
    # Depending on how critical this is at startup, you might raise the exception

# Define a more specific structure for what our call_gemini returns
class ParsedGeminiToolCall(BaseModel):  # Need to import BaseModel from pydantic
    name: str
    args: Dict[str, Any]

class ParsedGeminiResponse(BaseModel):  # Need to import BaseModel from pydantic
    text: Optional[str] = None
    tool_calls: Optional[List[ParsedGeminiToolCall]] = None  # Changed from functionCall to tool_calls to match OpenAI/Langchain better if preferred, or keep functionCall
                                                          # The Gemini SDK uses 'function_calls' in its response objects.

# Define structures for Tool and FunctionDeclaration to match Gemini SDK needs
# These are for constructing the 'tools' argument for the Gemini API
class GeminiParameterSchema(BaseModel):  # Pydantic model for JSON schema
    type: str  # e.g., "object", "string", "integer"
    properties: Optional[Dict[str, Any]] = None
    required: Optional[List[str]] = None
    description: Optional[str] = None  # For object properties

class GeminiFunctionDeclaration(BaseModel):
    name: str
    description: str
    parameters: Optional[GeminiParameterSchema] = None  # JSON Schema for parameters

class GeminiTool(BaseModel):
    function_declarations: List[GeminiFunctionDeclaration]


async def call_gemini(
    history: List[GeminiContent],  # Expecting Pydantic models from schemas.py
    tools: Optional[List[GeminiTool]] = None,  # Expecting Pydantic models
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    model_name: str = "gemini-1.5-flash-latest"  # Or your preferred model
) -> ParsedGeminiResponse:
    """
    Calls the Gemini API with conversation history and optional tools.
    Parses the response to extract text or function calls.
    """
    if not genai.api_key:  # Check if API key was configured
        logger.error("Gemini API key not configured. Cannot call API.")
        raise ValueError("Gemini API key is not configured.")

    logger.debug(f"Calling Gemini model: {model_name}")
    logger.debug(f"Gemini call history: {[msg.model_dump(exclude_none=True) for msg in history]}")
    if tools:
        logger.debug(f"Gemini call tools: {[tool.model_dump(exclude_none=True) for tool in tools]}")

    try:
        model = genai.GenerativeModel(
            model_name=model_name,
            # safety_settings=... # Add safety settings if needed
            generation_config=genai.types.GenerationConfig(  # Use SDK's GenerationConfig
                temperature=temperature,
                max_output_tokens=max_output_tokens,
                # top_p=...,
                # top_k=...
            ),
            tools=tools  # Pass Pydantic models directly if SDK supports it, or convert to dicts
        )
        
        # Convert Pydantic history to list of dicts if SDK expects raw dicts
        # The SDK often handles Pydantic models directly or via .model_dump()
        # For genai.GenerativeModel.generate_content, contents should be list of Content (or dicts)
        # GeminiContent from schemas.py should map to this.
        contents_for_sdk = [msg.model_dump(exclude_none=True) for msg in history]

        response = await model.generate_content_async(  # Use async version
            contents=contents_for_sdk,
            # tools are configured on the model instance now
        )
        
        logger.debug(f"Raw Gemini response: {response}")

        # Process the response
        # The Gemini Python SDK response structure is usually response.candidates[0].content.parts
        # A part can have text or function_call
        
        # Check for safety blocks first
        if not response.candidates:
             if hasattr(response, 'prompt_feedback') and response.prompt_feedback.block_reason:
                logger.error(f"Gemini request blocked due to safety settings: {response.prompt_feedback.block_reason_message}")
                raise ValueError(f"Gemini request blocked by safety filter: {response.prompt_feedback.block_reason_message}")
             logger.error("No candidates in Gemini response.")
             raise ValueError("No candidates received from Gemini.")

        candidate = response.candidates[0]
        
        # Further safety check on candidate level
        # Valid finish reasons that allow content processing
        valid_finish_reasons = ["STOP", "MAX_TOKENS", "TOOL_CALLS"]
        if candidate.finish_reason.name not in valid_finish_reasons:
             # If finish_reason is SAFETY, BLOCKLIST, etc.
            if candidate.finish_reason.name == "SAFETY":
                logger.error(f"Gemini response candidate blocked due to safety: {candidate.safety_ratings}")
                raise ValueError("Gemini response candidate blocked by safety filter.")
            elif candidate.finish_reason.name in ["BLOCKLIST", "PROHIBITED_CONTENT", "SPII"]:
                logger.error(f"Gemini response candidate blocked due to content policy: {candidate.finish_reason.name}")
                raise ValueError(f"Gemini response candidate blocked by content filter: {candidate.finish_reason.name}")
            # Could also be RECITATION, etc.
            logger.warn(f"Gemini candidate finished with reason: {candidate.finish_reason.name}. May not have expected content.")


        all_text_parts = []
        all_tool_calls = []

        for part in candidate.content.parts:
            if hasattr(part, 'text') and part.text:
                all_text_parts.append(part.text)
            if hasattr(part, 'function_call') and part.function_call:
                # Convert SDK's FunctionCall to our ParsedGeminiToolCall
                all_tool_calls.append(ParsedGeminiToolCall(
                    name=part.function_call.name,
                    args=dict(part.function_call.args)  # SDK args is a 'Struct' like dict
                ))
        
        # Consolidate response
        final_text = "\n".join(all_text_parts) if all_text_parts else None
        
        if not final_text and not all_tool_calls:
             # If no text and no tool calls, but also no error, it might be an empty response.
             # Or if finish_reason was like MAX_TOKENS.
             logger.warn(f"Gemini response contained no text and no tool calls. Finish reason: {candidate.finish_reason.name}")
             # Return empty text so the agent loop knows nothing more came from LLM this turn.
             final_text = ""  # Or handle as an error depending on desired behavior

        return ParsedGeminiResponse(text=final_text, tool_calls=all_tool_calls if all_tool_calls else None)

    except Exception as e:
        logger.error(f"Error calling Gemini API or processing response: {e}", exc_info=True)
        # Re-raise or return a custom error object that the agent loop can handle
        raise  # Or: return ParsedGeminiResponse(text=f"Error communicating with AI: {e}") 