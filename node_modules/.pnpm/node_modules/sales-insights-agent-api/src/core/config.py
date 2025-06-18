from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "Sales Insights Agent API"
    LOG_LEVEL: str = "debug"
    
    SUPABASE_URL: Optional[str] = None
    SUPABASE_SERVICE_KEY: Optional[str] = None  # Changed from SUPABASE_KEY for clarity and convention
    GOOGLE_API_KEY: Optional[str] = None

    # Optional: for OAuth if you implement it in Python
    GOOGLE_OAUTH_CLIENT_ID: Optional[str] = None
    GOOGLE_OAUTH_CLIENT_SECRET: Optional[str] = None
    GOOGLE_OAUTH_REDIRECT_URI: Optional[str] = "http://localhost:3001/api/auth/google/callback"  # Default for dev
    ENCRYPTION_KEY_GMAIL_TOKENS: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", extra='ignore')

@lru_cache()  # Cache the settings object
def get_settings():
    return Settings()

settings = get_settings()  # Make it easily importable 