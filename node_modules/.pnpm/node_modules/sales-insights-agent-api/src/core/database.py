from supabase import create_client, Client as SupabaseClient  # Renamed to avoid conflict
from .config import settings  # Use . for relative import within the same package

supabase_url: str = settings.SUPABASE_URL
supabase_key: str = settings.SUPABASE_SERVICE_KEY  # Changed to match documentation convention

try:
    supabase_client: SupabaseClient = create_client(supabase_url, supabase_key)
    print("Supabase client initialized successfully.")
except Exception as e:
    print(f"Error initializing Supabase client: {e}")
    supabase_client = None  # type: ignore 
    # Allow it to be None and handle elsewhere or raise critical error

# Dependency for FastAPI routes
async def get_supabase_client() -> SupabaseClient:
    if supabase_client is None:
        raise Exception("Supabase client is not initialized.")
    return supabase_client 