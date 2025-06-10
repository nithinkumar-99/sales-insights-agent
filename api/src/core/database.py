from supabase import create_client, Client as SupabaseClient  # Renamed to avoid conflict
from .config import settings  # Use . for relative import within the same package
from typing import Optional

def get_supabase_client_instance() -> SupabaseClient:
    """Get a Supabase client instance."""
    supabase_url = settings.SUPABASE_URL
    supabase_key = settings.SUPABASE_SERVICE_KEY
    
    if not supabase_url or not supabase_key:
        raise Exception("SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in environment variables")
    
    try:
        client = create_client(supabase_url, supabase_key)
        print("Supabase client initialized successfully.")
        return client
    except Exception as e:
        print(f"Error initializing Supabase client: {e}")
        raise Exception(f"Failed to initialize Supabase client: {e}")

# Dependency for FastAPI routes
async def get_supabase_client() -> SupabaseClient:
    return get_supabase_client_instance() 