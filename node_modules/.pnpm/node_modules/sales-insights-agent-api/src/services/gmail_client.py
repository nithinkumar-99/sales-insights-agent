"""
Gmail Client for Sales Insights Agent
Handles Gmail API integration and email processing
"""

import os
import base64
import json
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

logger = logging.getLogger(__name__)

# Gmail API scope
SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]

def get_oauth_flow():
    """Create OAuth flow from environment variables."""
    client_id = os.getenv('GOOGLE_OAUTH_CLIENT_ID')
    client_secret = os.getenv('GOOGLE_OAUTH_CLIENT_SECRET')
    redirect_uri = os.getenv('GOOGLE_OAUTH_REDIRECT_URI', 'http://localhost:3001/api/auth/google/callback')
    
    if not client_id or not client_secret:
        logger.error("Gmail OAuth credentials not found in environment variables. Please set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET")
        return None
    
    client_config = {
        "web": {
            "client_id": client_id,
            "client_secret": client_secret,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [redirect_uri]
        }
    }
    
    flow = Flow.from_client_config(client_config, SCOPES)
    flow.redirect_uri = redirect_uri
    return flow

def get_gmail_service(access_token: str = None, refresh_token: str = None):
    """Initializes and returns a Gmail API service object."""
    if not access_token:
        logger.error("No access token provided. Please complete OAuth flow first.")
        return None
    
    try:
        # Create credentials from tokens
        creds = Credentials(
            token=access_token,
            refresh_token=refresh_token,
            token_uri="https://oauth2.googleapis.com/token",
            client_id=os.getenv('GOOGLE_OAUTH_CLIENT_ID'),
            client_secret=os.getenv('GOOGLE_OAUTH_CLIENT_SECRET'),
            scopes=SCOPES
        )
        
        # Refresh if expired
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
        
        service = build("gmail", "v1", credentials=creds)
        return service
        
    except Exception as error:
        logger.error(f"An error occurred building Gmail service: {error}")
        return None

def fetch_emails(access_token: str, refresh_token: str = None, days: int = 1, max_results: int = 100) -> List[Dict[str, Any]]:
    """Fetches recent emails from the user's Gmail account."""
    service = get_gmail_service(access_token, refresh_token)
    if not service:
        return []

    try:
        query_date = (datetime.now() - timedelta(days=days)).strftime('%Y/%m/%d')
        query = f"after:{query_date}"

        results = (
            service.users()
            .messages()
            .list(userId="me", q=query, maxResults=max_results)
            .execute()
        )
        messages = results.get("messages", [])
        
        email_list = []
        if not messages:
            logger.info("No new messages found.")
            return []

        logger.info(f"Found {len(messages)} messages. Fetching details...")
        for msg_ref in messages:
            msg = (
                service.users()
                .messages()
                .get(userId="me", id=msg_ref["id"], format="full")
                .execute()
            )
            
            headers = msg["payload"]["headers"]
            subject = next((h["value"] for h in headers if h["name"] == "Subject"), "No Subject")
            sender = next((h["value"] for h in headers if h["name"] == "From"), "")
            recipient = next((h["value"] for h in headers if h["name"] == "To"), "")
            
            body = ""
            if "parts" in msg["payload"]:
                for part in msg["payload"]["parts"]:
                    if part["mimeType"] == "text/plain":
                        body_data = part["body"].get("data")
                        if body_data:
                            body = base64.urlsafe_b64decode(body_data).decode("utf-8")
                            break
            else:
                body_data = msg["payload"]["body"].get("data")
                if body_data:
                    body = base64.urlsafe_b64decode(body_data).decode("utf-8")

            email_list.append({
                "gmail_id": msg["id"],
                "thread_id": msg["threadId"],
                "subject": subject,
                "sender": sender,
                "recipient": recipient,
                "snippet": msg["snippet"],
                "body": body,
                "received_at": datetime.fromtimestamp(int(msg["internalDate"]) / 1000).isoformat(),
                "is_read": "UNREAD" not in msg.get("labelIds", []),
            })
        return email_list

    except HttpError as error:
        logger.error(f"An error occurred fetching emails: {error}")
        return []

def get_authorization_url():
    """Get the authorization URL for OAuth flow."""
    flow = get_oauth_flow()
    if not flow:
        return None
    
    authorization_url, _ = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true'
    )
    return authorization_url

def exchange_code_for_tokens(authorization_code: str):
    """Exchange authorization code for access and refresh tokens."""
    flow = get_oauth_flow()
    if not flow:
        return None
    
    try:
        flow.fetch_token(code=authorization_code)
        credentials = flow.credentials
        
        return {
            "access_token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "expires_at": credentials.expiry.isoformat() if credentials.expiry else None
        }
    except Exception as error:
        logger.error(f"Error exchanging code for tokens: {error}")
        return None

# Encryption utilities for token storage
def encrypt_tokens(tokens: Dict[str, Any], key: str) -> str:
    """Encrypt tokens for secure storage"""
    try:
        # Simple base64 encoding for now (replace with proper encryption in production)
        token_json = json.dumps(tokens)
        encoded = base64.b64encode(token_json.encode()).decode()
        return encoded
    except Exception as e:
        logger.error(f"Failed to encrypt tokens: {e}")
        raise

def decrypt_tokens(encrypted_tokens: str, key: str) -> Dict[str, Any]:
    """Decrypt tokens from secure storage"""
    try:
        # Simple base64 decoding for now (replace with proper decryption in production)
        decoded = base64.b64decode(encrypted_tokens.encode()).decode()
        return json.loads(decoded)
    except Exception as e:
        logger.error(f"Failed to decrypt tokens: {e}")
        raise
