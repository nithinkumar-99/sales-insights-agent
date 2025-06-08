# api/src/mcp_tools/lead_tools.py
from supabase import Client as SupabaseClient
from typing import List, Dict, Any
try:
    from ..schemas import LeadSchema  # Or a more specific return type like List[LeadSchema]
except ImportError:
    # Fallback for direct execution
    import sys
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
    from schemas import LeadSchema

async def get_new_leads(
    supabase: SupabaseClient, 
    user_id: str, 
    args: Dict[str, Any]  # Arguments from LLM, empty for now
) -> List[Dict[str, Any]]:  # Return data that can be JSON serialized easily
    print(f"[MCP Tool: get_new_leads] Called for userId: {user_id} with args: {args}")
    # Your existing Supabase query logic for new leads
    # Ensure you return data that matches LeadSchema (or its content part)
    # For now, a placeholder:
    try:
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("insight_type", "new_lead") \
            .eq("is_new_for_user", True) \
            .order("created_at", desc=True) \
            .limit(5) \
            .execute()
        
        if response.data:
            print(f"[MCP Tool: get_new_leads] Found {len(response.data)} leads.")
            # Mark as seen
            lead_ids = [lead['id'] for lead in response.data]
            if lead_ids:
                supabase.table("insights") \
                    .update({"is_new_for_user": False, "updated_at": "now()"}) \
                    .in_("id", lead_ids) \
                    .eq("user_id", user_id) \
                    .execute()
            return response.data  # Return raw data for now, or map to LeadSchema
        print("[MCP Tool: get_new_leads] No new leads found.")
        return []
    except Exception as e:
        print(f"[MCP Tool: get_new_leads] Error: {e}")
        return [] 