import logging
from supabase import Client as SupabaseClient
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

async def get_urgent_followups(supabase: SupabaseClient, user_id: str, args: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Fetch urgent follow-ups for the current user from the insights table.
    Returns a list of urgent follow-up items or an empty list if none are found.
    """
    logger.info(f"Tool 'get_urgent_followups' called for user {user_id} with args {args}")
    
    try:
        # Query the insights table for urgent follow-ups
        response = supabase.table("insights").select("*").eq("user_id", user_id).eq("type", "urgent_followup").eq("is_read", False).execute()
        
        data_to_return = []
        if response.data:
            for item in response.data:
                # Transform the data to match UrgentFollowupSchema structure
                urgent_followup_item = {
                    "id": item.get("id"),
                    "email_id": item.get("email_id"),
                    "content": item.get("content", {}),  # This should contain the urgent followup details
                    "created_at": item.get("created_at")
                }
                data_to_return.append(urgent_followup_item)
            
            # Mark items as read
            item_ids = [item["id"] for item in response.data]
            if item_ids:
                update_response = supabase.table("insights").update({"is_read": True}).in_("id", item_ids).execute()
                logger.info(f"Marked {len(item_ids)} urgent follow-ups as read")
        
        logger.info(f"Returning {len(data_to_return)} urgent follow-ups for user {user_id}")
        return data_to_return
        
    except Exception as e:
        logger.error(f"Error fetching urgent follow-ups for user {user_id}: {e}", exc_info=True)
        return []  # Return empty list on error to allow graceful handling 