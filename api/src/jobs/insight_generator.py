# api/src/jobs/insight_generator.py
import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from supabase import Client as SupabaseClient

# Corrected imports for the new structure
from ..core.database import get_supabase_client
from ..services.gmail_client import fetch_emails
from ..llm.gemini_client import call_gemini  # Use our new centralized function
from ..schemas import (
    GeminiContent, 
    GeminiPart,
    GeminiTool,
    GeminiFunctionDeclaration,
    GeminiParameterSchema,
    GeminiParameterProperty,
    GLType
)

logger = logging.getLogger(__name__)

# Tool definitions for insight generation
INSIGHT_TOOLS = [
    GeminiTool(function_declarations=[
        GeminiFunctionDeclaration(
            name="extract_sales_insights",
            description="Extract key sales insights from email data",
            parameters=GeminiParameterSchema(
                type=GLType.OBJECT,
                properties={
                    "insights": GeminiParameterProperty(
                        type=GLType.ARRAY,
                        description="List of extracted insights",
                        items=GeminiParameterProperty(
                            type=GLType.OBJECT,
                            properties={
                                "title": GeminiParameterProperty(type=GLType.STRING, description="Insight title"),
                                "description": GeminiParameterProperty(type=GLType.STRING, description="Detailed description"),
                                "category": GeminiParameterProperty(type=GLType.STRING, description="Insight category"),
                                "priority": GeminiParameterProperty(type=GLType.STRING, description="Priority level"),
                                "action_required": GeminiParameterProperty(type=GLType.BOOLEAN, description="Whether action is required")
                            },
                            required=["title", "description", "category", "priority", "action_required"]
                        )
                    )
                },
                required=["insights"]
            )
        )
    ])
]

class InsightGenerator:
    def __init__(self, supabase_client: SupabaseClient):
        self.supabase = supabase_client

    async def generate_insights(self, user_id: str) -> List[Dict[str, Any]]:
        """Generate insights for a specific user"""
        try:
            # TODO: Fetch user's Gmail tokens from database
            # For now, skip email fetching if no tokens available
            logger.info(f"Generating insights for user {user_id} (email fetching not implemented yet)")
            
            # Placeholder: In a real implementation, you would:
            # 1. Get user's Gmail access_token and refresh_token from database
            # 2. Call fetch_emails(access_token, refresh_token, days=7)
            # 3. Process the emails for insights
            
            # For now, return empty insights
            emails = []
            
            if not emails:
                logger.info(f"No emails found for user {user_id}")
                return []

            # Prepare conversation for Gemini
            email_summary = self._prepare_email_summary(emails)
            conversation = [
                GeminiContent(
                    role="user",
                    parts=[GeminiPart(text=f"""
                    Analyze the following email data and extract key sales insights:
                    
                    {email_summary}
                    
                    Please identify:
                    1. New leads and opportunities
                    2. Follow-up actions needed
                    3. Deal progression updates
                    4. Customer engagement patterns
                    5. Potential risks or concerns
                    
                    Use the extract_sales_insights function to provide structured insights.
                    """)]
                )
            ]

            # Call Gemini using our new function
            response = await call_gemini(
                history=conversation,
                tools=INSIGHT_TOOLS,
                temperature=0.3,
                model_name="gemini-1.5-flash-latest"
            )

            insights = []
            if response.tool_calls:
                for tool_call in response.tool_calls:
                    if tool_call.name == "extract_sales_insights":
                        insights.extend(tool_call.args.get("insights", []))

            # Store insights in database
            if insights:
                await self._store_insights(user_id, insights)

            return insights

        except Exception as e:
            logger.error(f"Error generating insights for user {user_id}: {e}", exc_info=True)
            return []

    def _prepare_email_summary(self, emails: List[Dict[str, Any]]) -> str:
        """Prepare a summary of emails for analysis"""
        summary_parts = []
        for email in emails[:20]:  # Limit to recent 20 emails
            summary_parts.append(f"""
            From: {email.get('sender', 'Unknown')}
            Subject: {email.get('subject', 'No Subject')}
            Date: {email.get('date', 'Unknown')}
            Content: {email.get('body', '')[:500]}...
            ---
            """)
        return "\n".join(summary_parts)

    async def _store_insights(self, user_id: str, insights: List[Dict[str, Any]]) -> None:
        """Store insights in the database"""
        try:
            for insight in insights:
                insight_data = {
                    "user_id": user_id,
                    "title": insight.get("title"),
                    "description": insight.get("description"),
                    "category": insight.get("category"),
                    "priority": insight.get("priority"),
                    "action_required": insight.get("action_required", False),
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat()
                }
                
                result = self.supabase.table("insights").insert(insight_data).execute()
                if result.data:
                    logger.info(f"Stored insight: {insight.get('title')}")
                else:
                    logger.error(f"Failed to store insight: {insight.get('title')}")

        except Exception as e:
            logger.error(f"Error storing insights: {e}", exc_info=True)

async def run_insight_generation():
    """Run insight generation for all users"""
    try:
        supabase = await get_supabase_client()
        generator = InsightGenerator(supabase)
        
        # Get all users (you might want to add pagination for large user bases)
        users_result = supabase.table("users").select("id").execute()
        
        if not users_result.data:
            logger.info("No users found for insight generation")
            return

        for user in users_result.data:
            user_id = user["id"]
            logger.info(f"Generating insights for user: {user_id}")
            await generator.generate_insights(user_id)
            
        logger.info("Insight generation completed for all users")

    except Exception as e:
        logger.error(f"Error in insight generation job: {e}", exc_info=True)

# Scheduler function (can be called by a cron job or task scheduler)
async def scheduled_insight_generation():
    """Scheduled task for insight generation"""
    logger.info("Starting scheduled insight generation")
    await run_insight_generation()
    logger.info("Scheduled insight generation completed")

if __name__ == "__main__":
    asyncio.run(scheduled_insight_generation()) 