# api/src/mcp_tools/lead_tools.py
import logging
from supabase import Client as SupabaseClient
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

async def get_new_leads(
    supabase: SupabaseClient,
    user_id: str,
    args: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """
    Fetches new, unread lead insights for the current user.
    """
    logger.info(f"[MCP Tool: get_new_leads] Called for userId: {user_id}")
    try:
        # CORRECTED QUERY: Use `type` and `is_read`
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("type", "new_lead") \
            .eq("is_read", False) \
            .order("created_at", desc=True) \
            .limit(5) \
            .execute()

        if not response.data:
            logger.info("[MCP Tool: get_new_leads] No new leads found.")
            return []

        logger.info(f"[MCP Tool: get_new_leads] Found {len(response.data)} leads.")

        # Mark as read
        item_ids = [item['id'] for item in response.data]
        if item_ids:
            supabase.table("insights") \
                .update({"is_read": True}) \
                .in_("id", item_ids) \
                .execute()

        # Transform data to match schema
        results = []
        for item in response.data:
            results.append({
                "id": item.get("id"),
                "email_id": item.get("email_id"),
                "content": item.get("content", {}),
                "created_at": item.get("created_at")
            })
        return results

    except Exception as e:
        logger.error(f"[MCP Tool: get_new_leads] Error: {e}", exc_info=True)
        return [] 