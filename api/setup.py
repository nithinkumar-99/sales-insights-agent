#!/usr/bin/env python3
"""
Setup script for Sales Insights Agent API
"""

import os
import sys

def install_requirements():
    """Install Python requirements"""
    os.system("pip install -r requirements.txt")

def setup_environment():
    """Setup development environment"""
    print("Setting up Sales Insights Agent API - FastAPI Backend")
    print("=" * 50)
    
    # Check Python version
    if sys.version_info < (3, 8):
        print("Error: Python 3.8 or higher is required")
        sys.exit(1)
    
    print(f"✓ Python {sys.version_info.major}.{sys.version_info.minor} detected")
    
    # Install requirements
    print("Installing Python dependencies...")
    install_requirements()
    print("✓ Dependencies installed")
    
    # Check for .env file
    if not os.path.exists('.env'):
        print("⚠️  Warning: .env file not found")
        print("Please create a .env file with the following variables:")
        print("- SUPABASE_URL")
        print("- SUPABASE_SERVICE_KEY")
        print("- GEMINI_API_KEY")
        print("- GOOGLE_OAUTH_CLIENT_ID")
        print("- GOOGLE_OAUTH_CLIENT_SECRET")
        print("- GOOGLE_OAUTH_REDIRECT_URI")
        print("- ENCRYPTION_KEY_GMAIL_TOKENS")
    else:
        print("✓ .env file found")
    
    print("\nSetup complete! You can now run:")
    print("  python src/main.py")
    print("  or")
    print("  uvicorn src.main:app --host 0.0.0.0 --port 3001 --reload")

if __name__ == "__main__":
    setup_environment() 