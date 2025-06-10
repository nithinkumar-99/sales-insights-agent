# Gmail API Setup Guide

This guide explains how to set up Gmail API access for the Sales Insights Agent using environment variables.

## Prerequisites

1. A Google Cloud Project
2. Gmail API enabled
3. OAuth 2.0 credentials configured

## Step-by-Step Setup

### 1. Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Note your project ID

### 2. Enable Gmail API

1. In the Google Cloud Console, go to **APIs & Services** > **Library**
2. Search for "Gmail API"
3. Click on "Gmail API" and click **Enable**

### 3. Create OAuth 2.0 Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in the required fields (App name, User support email, Developer contact)
   - Add your email to test users
4. For Application type, choose **Web application**
5. Give it a name (e.g., "Sales Insights Agent")
6. Add authorized redirect URIs:
   - `http://localhost:3001/api/auth/google/callback` (for development)
   - Your production callback URL (for production)
7. Click **Create**

### 4. Get Your Credentials

After creating the OAuth client, you'll see:
- **Client ID** (looks like: `123456789-abcdef.apps.googleusercontent.com`)
- **Client Secret** (looks like: `GOCSPX-abcdef123456`)

### 5. Set Environment Variables

Add these to your `.env` file in the `api/` directory:

```env
# Gmail API Configuration
GOOGLE_OAUTH_CLIENT_ID=your_client_id_here
GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret_here
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:3001/api/auth/google/callback

# Optional: For token encryption
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_character_encryption_key_here
```

### 6. First-Time Authorization

When you first run the application and try to fetch emails:

1. The system will redirect you to Google's OAuth page
2. Sign in with your Google account
3. Grant the requested permissions (Gmail read-only access)
4. You'll be redirected back to the application
5. Tokens will be automatically saved and encrypted in the database

## Environment Variables Explained

- **`GOOGLE_OAUTH_CLIENT_ID`**: Your OAuth client ID from Google Cloud Console
- **`GOOGLE_OAUTH_CLIENT_SECRET`**: Your OAuth client secret from Google Cloud Console  
- **`GOOGLE_OAUTH_REDIRECT_URI`**: Where Google redirects after authorization
- **`ENCRYPTION_KEY_GMAIL_TOKENS`**: (Optional) 32-character key for encrypting stored tokens

## Security Notes

- Keep your client secret private
- The application only requests read-only access to Gmail
- Tokens are automatically refreshed when they expire
- All tokens are encrypted before database storage

## Testing

You can test the Gmail integration by:

1. Starting the application
2. Making a request to `/api/emails/sync` 
3. Following the OAuth flow if prompted
4. Checking that emails are fetched successfully

## Troubleshooting

### "Invalid client" error
- Verify your `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`
- Check that the OAuth client is still active in Google Cloud Console

### "Redirect URI mismatch"
- Ensure `GOOGLE_OAUTH_REDIRECT_URI` matches exactly what's configured in Google Cloud Console
- Include the protocol (`http://` or `https://`)

### "Access blocked" error
- Make sure your email is added as a test user in the OAuth consent screen
- Verify the Gmail API is enabled for your project

### Token refresh errors
- Check your internet connection
- Verify the OAuth client is still active in Google Cloud Console
- The system will automatically re-authorize if needed 