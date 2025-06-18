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
    model_name: str = "gemini-2.0-flash"  # Using stable Gemini 2.0 Flash
) -> ParsedGeminiResponse:
    """
    Calls the Gemini API using the new google-genai SDK's async client.
    This function is now fully compatible with the latest Google Gen AI SDK.
    """
    
    # 1. Check API key
    if not settings.GOOGLE_API_KEY:
        raise ValueError("GOOGLE_API_KEY is not set in environment variables")

    # 2. Initialize the client with explicit API key
    client = genai.Client(api_key=settings.GOOGLE_API_KEY)
    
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
                        if hasattr(schema, 'enum') and schema.enum:
                            schema_dict['enum'] = schema.enum
                        if hasattr(schema, 'properties') and schema.properties:
                            schema_dict['properties'] = {}
                            for prop_name, prop_schema in schema.properties.items():
                                schema_dict['properties'][prop_name] = convert_schema(prop_schema)
                        if hasattr(schema, 'required') and schema.required:
                            schema_dict['required'] = schema.required
                        if hasattr(schema, 'items') and schema.items:
                            schema_dict['items'] = convert_schema(schema.items)
                        return schema_dict
                    
                    parameters_schema = types.Schema(**convert_schema(func_decl.parameters))
                
                # Create the function declaration
                function_declaration = types.FunctionDeclaration(
                    name=func_decl.name,
                    description=func_decl.description,
                    parameters=parameters_schema
                )
                function_declarations.append(function_declaration)
            
            # Wrap in types.Tool
            sdk_tool = types.Tool(function_declarations=function_declarations)
            sdk_tools.append(sdk_tool)
    
    # 4. Convert history to SDK format
    sdk_contents = []
    for content in history:
        parts = []
        for part in content.parts:
            if part.text:
                parts.append(types.Part.from_text(text=part.text))
            elif part.functionCall:
                parts.append(types.Part.from_function_call(
                    name=part.functionCall.name,
                    args=part.functionCall.args
                ))
            elif part.functionResponse:
                parts.append(types.Part.from_function_response(
                    name=part.functionResponse.name,
                    response=part.functionResponse.response
                ))
        
        if parts:
            sdk_contents.append(types.Content(
                role=content.role,
                parts=parts
            ))
    
    # 5. Make the API call
    try:
        # Create config with tools if provided
        config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_output_tokens
        )
        
        # Add tools to config if provided
        if sdk_tools:
            config.tools = sdk_tools
        
        response = await client.aio.models.generate_content(
            model=model_name,
            contents=sdk_contents,
            config=config
        )
        
        logger.info(f"[Gemini Client] API call successful")
        
        # 6. Parse response
        response_text = None
        if response.text:
            response_text = response.text
            
        tool_calls = []
        if hasattr(response, 'function_calls') and response.function_calls:
            for fc in response.function_calls:
                tool_calls.append(ParsedGeminiToolCall(
                    name=fc.name,
                    args=fc.args if hasattr(fc, 'args') else {}
                ))

        return ParsedGeminiResponse(
            text=response_text,
            tool_calls=tool_calls
        )

    except Exception as e:
        logger.error(f"Error calling Gemini API: {e}")
        raise 