# api/src/mcp_tools/action_item_tools.py
import logging
from supabase import Client as SupabaseClient
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

async def get_action_items(
    supabase: SupabaseClient,
    user_id: str,
    args: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """
    Fetches action item insights for the current user, prioritized by priority and recency.
    Includes email content automatically so Gemini has full context.
    """
    logger.info(f"[MCP Tool: get_action_items] Called for userId: {user_id}")
    try:
        # Get action items first
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("type", "action_item") \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()

        if not response.data:
            logger.info("[MCP Tool: get_action_items] No action items found")
            return []

        logger.info(f"[MCP Tool: get_action_items] Found {len(response.data)} action items")

        # Transform data and fetch email content for each item
        results = []
        for item in response.data:
            content = item.get("content", {})
            
            # Extract priority for sorting
            priority = content.get("priority_level", content.get("priority", "medium"))
            priority_score = {"high": 3, "medium": 2, "low": 1}.get(priority.lower(), 2)
            
            result = {
                "id": item.get("id"),
                "email_id": item.get("email_id"),
                "priority": priority,
                "priority_score": priority_score,
                "content": content,
                "created_at": item.get("created_at")
            }
            
            # Fetch email content if email_id exists
            if item.get("email_id"):
                try:
                    email_response = supabase.table("emails") \
                        .select("subject, sender, recipient, body, received_at") \
                        .eq("id", item["email_id"]) \
                        .eq("user_id", user_id) \
                        .execute()
                    
                    if email_response.data:
                        email_data = email_response.data[0]
                        result["email"] = {
                            "subject": email_data.get("subject", "No Subject"),
                            "sender": email_data.get("sender", "Unknown Sender"),
                            "recipient": email_data.get("recipient", ""),
                            "body": email_data.get("body", ""),
                            "received_at": email_data.get("received_at")
                        }
                    else:
                        result["email"] = {"subject": "Email not found", "sender": "", "recipient": "", "body": "", "received_at": ""}
                except Exception as e:
                    logger.warning(f"Failed to fetch email {item['email_id']}: {e}")
                    result["email"] = {"subject": "Email fetch failed", "sender": "", "recipient": "", "body": "", "received_at": ""}
            else:
                result["email"] = {"subject": "No email associated", "sender": "", "recipient": "", "body": "", "received_at": ""}
            
            results.append(result)

        # Sort by priority (highest first), then by recency
        results.sort(key=lambda x: (-x["priority_score"], x["created_at"]), reverse=True)

        return results

    except Exception as e:
        logger.error(f"[MCP Tool: get_action_items] Error: {e}", exc_info=True)
        return [] 