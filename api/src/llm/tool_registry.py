# api/src/llm/tool_registry.py
from typing import List, Callable, Dict, Any, Awaitable
try:
    from ..schemas import LeadSchema, ActionItemSchema, GeminiFunctionDeclaration, GeminiParameterSchema, GeminiTool, GLType  # For tool return type hints if needed
    from ..mcp_tools.lead_tools import get_new_leads  # Assuming you'll create this file/function
    from ..mcp_tools.action_item_tools import get_action_items  # Assuming you'll create this
    from ..mcp_tools.followup_tools import get_urgent_followups  # Import urgent followups tool
    # Import other tool functions
except ImportError:
    # Fallback for direct execution
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from schemas import LeadSchema, ActionItemSchema, GeminiFunctionDeclaration, GeminiParameterSchema, GeminiTool, GLType
    from mcp_tools.lead_tools import get_new_leads
    from mcp_tools.action_item_tools import get_action_items
    from mcp_tools.followup_tools import get_urgent_followups

# --- Tool Function Declarations for Gemini ---

get_new_leads_function_declaration = GeminiFunctionDeclaration(
    name="get_new_leads",
    description="Fetches new, unread sales leads for the current user. Returns a list of leads or an empty list if none are found.",
    parameters=None  # No parameters needed for this tool
)

get_action_items_function_declaration = GeminiFunctionDeclaration(
    name="get_action_items",
    description="Fetches new, unread action items for the current user. Returns a list of items or an empty list if none are found.",
    parameters=None  # No parameters needed for this tool
)

get_urgent_followups_function_declaration = GeminiFunctionDeclaration(
    name="get_urgent_followups",
    description="Fetches new, unread urgent follow-ups for the current user. Returns a list of items or an empty list if none are found.",
    parameters=None  # No parameters needed for this tool
)

# --- BEST PRACTICE: Consolidate all function declarations into a single tool ---
# While having a list of tools with one function each works, this is cleaner.
ALL_MCP_TOOL_DEFINITIONS: List[GeminiTool] = [
    GeminiTool(function_declarations=[
        get_new_leads_function_declaration,
        get_action_items_function_declaration,
        get_urgent_followups_function_declaration,
    ])
]

# --- Mapping tool names to their callable Python functions ---
# The callable should accept (supabase_client, user_id, args_from_llm_dict)
# For now, our example tools don't take complex args from LLM, so args_from_llm_dict might be empty
ToolCallable = Callable[[Any, str, Dict[str, Any]], Awaitable[Any]]  # Type hint for tool functions

MCP_TOOL_IMPLEMENTATIONS: Dict[str, ToolCallable] = {
    get_new_leads_function_declaration.name: get_new_leads,
    get_action_items_function_declaration.name: get_action_items,
    get_urgent_followups_function_declaration.name: get_urgent_followups,
    # ... map other tool names to their functions
} 