import asyncio
import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def fix_insights():
    # Initialize Supabase client
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_SERVICE_KEY")
    
    if not supabase_url or not supabase_key:
        print("❌ Missing Supabase credentials")
        return
    
    supabase: Client = create_client(supabase_url, supabase_key)
    
    user_id = "0fd1c464-815f-40c4-ace8-bd8a69c242d2"
    
    print(f"🔧 Fixing insights for user: {user_id}")
    print("=" * 60)
    
    try:
        # Reset all insights to unread for this user
        response = supabase.table("insights").update({
            "is_read": False
        }).eq("user_id", user_id).execute()
        
        print(f"✅ Updated {len(response.data)} insights to unread status")
        
        # Verify the fix
        insights_response = supabase.table("insights").select("*").eq("user_id", user_id).execute()
        print(f"💡 Total insights: {len(insights_response.data)}")
        
        # Check by type
        for insight_type in ['new_lead', 'urgent_followup', 'action_item']:
            type_insights = [i for i in insights_response.data if i['type'] == insight_type]
            unread_count = len([i for i in type_insights if not i['is_read']])
            print(f"   - {insight_type}: {len(type_insights)} total, {unread_count} unread")
            
    except Exception as e:
        print(f"❌ Error fixing insights: {e}")
    
    print("=" * 60)
    print("✅ Insights fix complete")

if __name__ == "__main__":
    asyncio.run(fix_insights()) 