# api/src/llm/gemini_client.py

import logging
from google import genai
from google.genai import types
from typing import List, Optional

# Correctly import from our project's schemas and config
from ..core.config import get_settings
from ..schemas import GeminiContent, GeminiTool, ParsedGeminiResponse, ParsedGeminiToolCall

logger = logging.getLogger(__name__)

# Get settings instance
settings = get_settings()

# The new SDK does not require a global configure() call. 
# The client will automatically use the GOOGLE_API_KEY environment variable.

async def call_gemini(
    history: List[GeminiContent],
    tools: Optional[List[GeminiTool]] = None,
    temperature: float = 0.7,
    max_output_tokens: int = 2048,
    model_name: str = "gemini-1.5-flash-latest"
) -> ParsedGeminiResponse:
    """
    Calls the Gemini API using the new google-genai SDK's async client.
    This function is now fully compliant with the migration guide.
    """
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not set in the environment.")

    # 1. Initialize the client with explicit API key (as per the migration doc)
    client = genai.Client(api_key=settings.GOOGLE_API_KEY)

    # 2. Prepare the request configuration
    sdk_history = [msg.model_dump(exclude_none=True, mode='json') for msg in history]
    
    generation_config = types.GenerateContentConfig(
        temperature=temperature,
        max_output_tokens=max_output_tokens,
    )
    
    # 3. Convert tools to the correct SDK format
    sdk_tools = None
    if tools:
        sdk_tools = []
        for tool in tools:
            # Each tool contains function_declarations
            function_declarations = []
            for func_decl in tool.function_declarations:
                # Convert our schema to types.FunctionDeclaration
                parameters_schema = None
                if func_decl.parameters:
                    # Convert our parameter schema to types.Schema
                    def convert_schema(schema):
                        schema_dict = {
                            'type': schema.type.value,  # Convert enum to string
                        }
                        if hasattr(schema, 'description') and schema.description:
                            schema_dict['description'] = schema.description
                        if hasattr(schema, 'properties') and schema.properties:
                            schema_dict['properties'] = {
                                k: convert_schema(v) for k, v in schema.properties.items()
                            }
                        if hasattr(schema, 'required') and schema.required:
                            schema_dict['required'] = schema.required
                        if hasattr(schema, 'items') and schema.items:
                            schema_dict['items'] = convert_schema(schema.items)
                        return types.Schema(**schema_dict)
                    
                    parameters_schema = convert_schema(func_decl.parameters)
                
                # Create the function declaration
                function_declaration = types.FunctionDeclaration(
                    name=func_decl.name,
                    description=func_decl.description,
                    parameters=parameters_schema
                )
                function_declarations.append(function_declaration)
            
            # Create the tool with function declarations
            sdk_tool = types.Tool(function_declarations=function_declarations)
            sdk_tools.append(sdk_tool)

    try:
        # 4. Use the correct async method: client.aio.models.generate_content
        logger.debug(f"Calling Gemini model '{model_name}' with config.")
        
        response = await client.aio.models.generate_content(
            model=f"models/{model_name}",
            contents=sdk_history,
            config=generation_config.model_copy(update={'tools': sdk_tools} if sdk_tools else {})
        )

        if not response.candidates:
            logger.error("Gemini response has no candidates. Check safety settings or prompt.")
            if hasattr(response, 'prompt_feedback') and response.prompt_feedback.block_reason:
                raise ValueError(f"Request blocked by safety filter: {response.prompt_feedback.block_reason}")
            raise ValueError("No valid response from Gemini model.")

        candidate = response.candidates[0]
        
        # 5. Process the response
        text_parts = []
        tool_calls = []
        for part in candidate.content.parts:
            if part.text:
                text_parts.append(part.text)
            if hasattr(part, 'function_call') and part.function_call:
                tool_calls.append(ParsedGeminiToolCall(
                    name=part.function_call.name,
                    args=dict(part.function_call.args)
                ))
        
        final_text = "\n".join(text_parts) if text_parts else None
        
        if final_text is None and not tool_calls:
            logger.warning(f"Gemini response contained no text and no tool calls. Finish reason: {candidate.finish_reason}")
            final_text = ""

        return ParsedGeminiResponse(
            text=final_text,
            tool_calls=tool_calls if tool_calls else None
        )

    except Exception as e:
        logger.error(f"Error during Gemini API call: {e}", exc_info=True)
        raise 