import sys
import os
from pathlib import Path

# Add the parent directory to the Python path for direct execution
if __name__ == "__main__":
    current_dir = Path(__file__).parent
    parent_dir = current_dir.parent
    sys.path.insert(0, str(parent_dir))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

try:
    from .core.config import get_settings
    from .routers import chat, leads, emails
except ImportError:
    # For direct execution
    from src.core.config import get_settings
    from src.routers import chat, leads, emails

# Get settings
settings = get_settings()

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

app = FastAPI(
    title="Sales Insights Agent API",
    description="API for the AI Sales Insights Agent with MCP capabilities.",
    version="2.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health", tags=["System"])
async def health_check():
    return {"ok": True, "version": "2.0.0", "backend": "FastAPI/Python"}

# Include routers
app.include_router(chat.router)
app.include_router(leads.router)
app.include_router(emails.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app, 
        host="0.0.0.0", 
        port=3001, 
        log_level="debug",
        reload=True
    ) 