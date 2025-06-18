import logging
from supabase import Client as SupabaseClient
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

async def get_urgent_followups(
    supabase: SupabaseClient,
    user_id: str,
    args: Dict[str, Any]
) -> List[Dict[str, Any]]:
    """
    Fetches urgent follow-up insights for the current user, prioritized by urgency and recency.
    Includes email content automatically so Gemini has full context for responses.
    """
    logger.info(f"[MCP Tool: get_urgent_followups] Called for user {user_id}")
    try:
        # Get urgent follow-ups first
        response = supabase.table("insights") \
            .select("id, email_id, content, created_at") \
            .eq("user_id", user_id) \
            .eq("type", "urgent_followup") \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()

        if not response.data:
            logger.info("[MCP Tool: get_urgent_followups] No urgent follow-ups found")
            return []

        logger.info(f"[MCP Tool: get_urgent_followups] Found {len(response.data)} urgent follow-ups")

        # Transform data and fetch email content for each item
        results = []
        for item in response.data:
            content = item.get("content", {})
            urgency_score = content.get("urgency_score", 5)  # Default to medium urgency
            
            result = {
                "id": item.get("id"),
                "email_id": item.get("email_id"),
                "urgency_score": urgency_score,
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

        # Sort by urgency score (highest first), then by recency
        results.sort(key=lambda x: (-x["urgency_score"], x["created_at"]), reverse=True)
        
        return results

    except Exception as e:
        logger.error(f"[MCP Tool: get_urgent_followups] Error: {e}", exc_info=True)
        return [] 