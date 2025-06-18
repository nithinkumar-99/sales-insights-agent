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
    Fetches recent lead insights for the current user, prioritized by recency.
    Includes email content automatically so Gemini has full context.
    """
    logger.info(f"[MCP Tool: get_new_leads] Called for userId: {user_id}")
    try:
        # Get leads first
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("type", "new_lead") \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()

        if not response.data:
            logger.info("[MCP Tool: get_new_leads] No leads found")
            return []

        logger.info(f"[MCP Tool: get_new_leads] Found {len(response.data)} leads")

        # Transform data and fetch email content for each item
        results = []
        for item in response.data:
            content = item.get("content", {})
            
            result = {
                "id": item.get("id"),
                "email_id": item.get("email_id"),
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

        return results

    except Exception as e:
        logger.error(f"[MCP Tool: get_new_leads] Error: {e}", exc_info=True)
        return [] 