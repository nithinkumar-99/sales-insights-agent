# api/src/mcp_tools/action_item_tools.py
from supabase import Client as SupabaseClient
from typing import List, Dict, Any
try:
    from ..schemas import ActionItemSchema
except ImportError:
    # Fallback for direct execution
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from schemas import ActionItemSchema

async def get_action_items(
    supabase: SupabaseClient, 
    user_id: str, 
    args: Dict[str, Any]
) -> List[Dict[str, Any]]:
    print(f"[MCP Tool: get_action_items] Called for userId: {user_id} with args: {args}")
    # Your Supabase query for action items
    # Placeholder:
    try:
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("insight_type", "action_item") \
            .eq("is_new_for_user", True) \
            .order("created_at", desc=True) \
            .limit(5) \
            .execute()

        if response.data:
            print(f"[MCP Tool: get_action_items] Found {len(response.data)} action items.")
            # Mark as seen
            item_ids = [item['id'] for item in response.data]
            if item_ids:
                supabase.table("insights") \
                    .update({"is_new_for_user": False, "updated_at": "now()"}) \
                    .in_("id", item_ids) \
                    .eq("user_id", user_id) \
                    .execute()
            return response.data
        print("[MCP Tool: get_action_items] No new action items found.")
        return []
    except Exception as e:
        print(f"[MCP Tool: get_action_items] Error: {e}")
        return [] 