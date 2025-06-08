# api/src/llm/tool_registry.py
from typing import List, Callable, Dict, Any, Awaitable
try:
    from ..schemas import LeadSchema, ActionItemSchema  # For tool return type hints if needed
    from ..mcp_tools.lead_tools import get_new_leads  # Assuming you'll create this file/function
    from ..mcp_tools.action_item_tools import get_action_items  # Assuming you'll create this
    from ..mcp_tools.followup_tools import get_urgent_followups  # Import urgent followups tool
    # Import other tool functions
    from .gemini_client import GeminiFunctionDeclaration, GeminiParameterSchema, GeminiTool  # From gemini_client.py
except ImportError:
    # Fallback for direct execution
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from schemas import LeadSchema, ActionItemSchema
    from mcp_tools.lead_tools import get_new_leads
    from mcp_tools.action_item_tools import get_action_items
    from mcp_tools.followup_tools import get_urgent_followups
    from llm.gemini_client import GeminiFunctionDeclaration, GeminiParameterSchema, GeminiTool

# --- Tool Definitions for Gemini ---

get_new_leads_gemini_tool = GeminiFunctionDeclaration(
    name="get_new_leads",
    description="Fetches new, unread sales leads for the current user. Returns a list of leads or an empty list if none are found.",
    parameters=GeminiParameterSchema(
        type="object",
        properties={},  # No parameters for this version
        # Example if it took parameters:
        # properties={
        #     "max_results": GeminiParameterSchema(type="integer", description="Maximum number of leads to return")
        # }
    )
)

get_action_items_gemini_tool = GeminiFunctionDeclaration(
    name="get_action_items",
    description="Fetches new, unread action items for the current user. Returns a list of items or an empty list if none are found.",
    parameters=GeminiParameterSchema(
        type="object",
        properties={},  # No parameters for this version
        # Example:
        # properties={
        #     "contact_name": GeminiParameterSchema(type="string", description="Filter action items by contact name")
        # }
    )
)

get_urgent_followups_gemini_tool = GeminiFunctionDeclaration(
    name="get_urgent_followups",
    description="Fetches new, unread urgent follow-ups for the current user. Returns a list of items or an empty list if none are found.",
    parameters=GeminiParameterSchema(
        type="object",
        properties={},  # No parameters for this version
    )
)

# Import the GeminiTool wrapper from gemini_client
try:
    from .gemini_client import GeminiTool
except ImportError:
    from llm.gemini_client import GeminiTool

# List of all tool definitions to pass to Gemini (wrapped in GeminiTool)
ALL_MCP_TOOL_DEFINITIONS: List[GeminiTool] = [
    GeminiTool(function_declarations=[
        get_new_leads_gemini_tool,
        get_action_items_gemini_tool,
        get_urgent_followups_gemini_tool,
        # ... add others
    ])
]

# --- Mapping tool names to their callable Python functions ---
# The callable should accept (supabase_client, user_id, args_from_llm_dict)
# For now, our example tools don't take complex args from LLM, so args_from_llm_dict might be empty
ToolCallable = Callable[[Any, str, Dict[str, Any]], Awaitable[Any]]  # Type hint for tool functions

MCP_TOOL_IMPLEMENTATIONS: Dict[str, ToolCallable] = {
    get_new_leads_gemini_tool.name: get_new_leads,
    get_action_items_gemini_tool.name: get_action_items,
    get_urgent_followups_gemini_tool.name: get_urgent_followups,
    # ... map other tool names to their functions
} 