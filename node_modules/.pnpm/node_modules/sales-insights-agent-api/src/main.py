import sys
import os
from pathlib import Path
import logging
from contextlib import asynccontextmanager

# Add the parent directory to the Python path for direct execution
if __name__ == "__main__":
    current_dir = Path(__file__).parent.resolve()
    sys.path.insert(0, str(current_dir.parent))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from .core.config import get_settings
from .core.database import get_supabase_client
from .routers import chat, conversations

# Get settings
settings = get_settings()

# Configure logging with UTF-8 encoding
log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
# Define handlers with explicit encoding
stream_handler = logging.StreamHandler(sys.stdout)
stream_handler.setFormatter(logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s'))
stream_handler.encoding = 'utf-8'

file_handler = logging.FileHandler('api.log', encoding='utf-8') if not os.getenv('DISABLE_FILE_LOGGING') else logging.NullHandler()
file_handler.setFormatter(logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s'))

# Configure root logger
logging.basicConfig(
    level=log_level,
    handlers=[
        stream_handler,
        file_handler
    ]
)

# Set specific log levels for noisy third-party libraries
logging.getLogger('httpcore').setLevel(logging.WARNING)
logging.getLogger('hpack').setLevel(logging.WARNING)
logging.getLogger('httpx').setLevel(logging.WARNING)
logging.getLogger('asyncio').setLevel(logging.WARNING)
logging.getLogger('urllib3').setLevel(logging.WARNING)
logging.getLogger('supabase').setLevel(logging.INFO)

# Keep our application logs at the configured level
logging.getLogger('src').setLevel(log_level)
logging.getLogger(__name__).setLevel(log_level)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    logger.info("🚀 Starting Sales Insights Agent API...")
    
    # Test database connection
    try:
        supabase = await get_supabase_client()
        logger.info("✅ Database connection established")
    except Exception as e:
        logger.error(f"❌ Database connection failed: {e}")
        # Don't fail startup, but log the error
    
    # Start the insight generation scheduler
    try:
        from .jobs.scheduler import start_insight_scheduler
        start_insight_scheduler(interval_minutes=30)  # Run every 30 minutes
        logger.info("📅 Insight generation scheduler started (30-minute intervals)")
    except Exception as e:
        logger.error(f"❌ Failed to start insight scheduler: {e}")
    
    yield
    
    logger.info("🛑 Shutting down Sales Insights Agent API...")
    
    # Stop the scheduler
    try:
        from .jobs.scheduler import stop_insight_scheduler
        stop_insight_scheduler()
        logger.info("📅 Insight generation scheduler stopped")
    except Exception as e:
        logger.error(f"❌ Error stopping insight scheduler: {e}")

app = FastAPI(
    title="Sales Insights Agent API",
    description="AI-powered Sales Insights Agent with MCP (Model Context Protocol) capabilities for email analysis, lead generation, and sales automation.",
    version="2.1.0",
    docs_url="/docs" if settings.LOG_LEVEL.lower() == "debug" else None,
    redoc_url="/redoc" if settings.LOG_LEVEL.lower() == "debug" else None,
    lifespan=lifespan
)

# Security Middleware
app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["localhost", "127.0.0.1", "0.0.0.0", "*"]
)

# CORS Middleware - Production ready
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",  # Vite dev server
    "http://127.0.0.1:5173",
]

# Add production origins if specified
if hasattr(settings, 'FRONTEND_URL') and settings.FRONTEND_URL:
    allowed_origins.append(settings.FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "type": "server_error"}
    )

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    logger.warning(f"HTTP exception: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "type": "http_error"}
    )

# Health check endpoints
@app.get("/api/health", tags=["System"])
async def health_check():
    """Basic health check"""
    return {
        "status": "healthy",
        "version": "2.1.0",
        "backend": "FastAPI/Python",
        "environment": "production" if settings.LOG_LEVEL.lower() != "debug" else "development"
    }

@app.get("/api/debug/supabase", tags=["System"])
async def debug_supabase():
    """Debug endpoint to test Supabase connection"""
    try:
        supabase = await get_supabase_client()
        # Test a simple query
        response = supabase.table("users").select("id").limit(1).execute()
        return {
            "status": "connected",
            "message": "Supabase connection successful",
            "test_query": "users table accessible"
        }
    except Exception as e:
        logger.error(f"Supabase connection test failed: {e}")
        raise HTTPException(
            status_code=503,
            detail=f"Database connection failed: {str(e)}"
        )

# Root endpoint
@app.get("/", tags=["System"])
async def root():
    """Root endpoint"""
    return {
        "message": "Sales Insights Agent API",
        "version": "2.1.0",
        "docs": "/docs" if settings.LOG_LEVEL.lower() == "debug" else "Documentation disabled in production",
        "health": "/api/health"
    }

# Include routers
app.include_router(chat.router)
app.include_router(conversations.router)

# Log startup information
logger.info(f"🔧 Environment: {'Development' if settings.LOG_LEVEL.lower() == 'debug' else 'Production'}")
logger.info(f"🔧 Log Level: {settings.LOG_LEVEL}")
logger.info(f"🔧 CORS Origins: {allowed_origins}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0", 
        port=3001, 
        log_level=settings.LOG_LEVEL.lower(),
        reload=settings.LOG_LEVEL.lower() == "debug",
        access_log=True
    ) 