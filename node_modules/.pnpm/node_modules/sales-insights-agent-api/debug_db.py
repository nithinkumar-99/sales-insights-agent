import asyncio
import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def debug_database():
    # Check available environment variables
    print("🔍 Available environment variables:")
    env_vars = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_KEY', 'GOOGLE_API_KEY']
    for var in env_vars:
        value = os.getenv(var)
        if value:
            print(f"   ✅ {var}: {value[:20]}...")
        else:
            print(f"   ❌ {var}: Not set")
    print()
    
    # Initialize Supabase client
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_ANON_KEY") or os.getenv("SUPABASE_SERVICE_KEY")
    
    if not supabase_url or not supabase_key:
        print("❌ Missing Supabase credentials")
        print("💡 Tip: Make sure you have a .env file with SUPABASE_URL and SUPABASE_SERVICE_KEY")
        return
    
    supabase: Client = create_client(supabase_url, supabase_key)
    
    user_id = "0fd1c464-815f-40c4-ace8-bd8a69c242d2"
    
    print(f"🔍 Debugging database for user: {user_id}")
    print("=" * 60)
    
    # Check emails
    try:
        emails_response = supabase.table("emails").select("*").eq("user_id", user_id).execute()
        print(f"📧 Emails found: {len(emails_response.data)}")
        for email in emails_response.data[:3]:  # Show first 3
            print(f"   - {email['subject']} (ID: {email['id']})")
    except Exception as e:
        print(f"❌ Error fetching emails: {e}")
    
    # Check insights
    try:
        insights_response = supabase.table("insights").select("*").eq("user_id", user_id).execute()
        print(f"💡 Total insights found: {len(insights_response.data)}")
        
        # Check by type
        for insight_type in ['new_lead', 'urgent_followup', 'action_item']:
            type_insights = [i for i in insights_response.data if i['type'] == insight_type]
            unread_count = len([i for i in type_insights if not i['is_read']])
            print(f"   - {insight_type}: {len(type_insights)} total, {unread_count} unread")
            
            # Show first unread insight of each type
            unread = [i for i in type_insights if not i['is_read']]
            if unread:
                insight = unread[0]
                print(f"     Example: ID {insight['id']}, created: {insight['created_at']}")
    except Exception as e:
        print(f"❌ Error fetching insights: {e}")
    
    # Check conversations
    try:
        conversations_response = supabase.table("conversations").select("*").eq("user_id", user_id).execute()
        print(f"💬 Conversations found: {len(conversations_response.data)}")
    except Exception as e:
        print(f"❌ Error fetching conversations: {e}")
    
    print("=" * 60)
    print("✅ Database debug complete")

if __name__ == "__main__":
    asyncio.run(debug_database()) 