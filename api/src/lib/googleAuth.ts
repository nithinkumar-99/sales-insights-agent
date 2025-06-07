import 'dotenv/config';
import { google } from 'googleapis';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

// Types for OAuth flow
export interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

export interface GoogleUserInfo {
  id?: string;
  email: string;
  name: string | null;
  picture?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  gmail_access_token?: string;
  gmail_refresh_token?: string;
  gmail_token_expiry?: string;
}

// Create Supabase admin client
export function createSupabaseAdmin(): SupabaseClient {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!,
    { auth: { autoRefreshToken: false } }
  );
}

// Encryption utilities for Gmail tokens
export class TokenEncryption {
  private static getEncryptionKey(): Buffer {
    const key = process.env.ENCRYPTION_KEY_GMAIL_TOKENS;
    if (!key || key.length !== 64) {
      throw new Error('ENCRYPTION_KEY_GMAIL_TOKENS must be a 64-character hex string (32 bytes)');
    }
    return Buffer.from(key, 'hex');
  }

  static encrypt(text: string): string {
    const key = this.getEncryptionKey();
    const iv = randomBytes(12); // 12-byte IV for GCM
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from('gmail-tokens', 'utf8'));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    // Format: iv:authTag:encryptedData
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  static decrypt(encryptedText: string): string {
    const key = this.getEncryptionKey();
    const [ivHex, authTagHex, encrypted] = encryptedText.split(':');
    
    if (!ivHex || !authTagHex || !encrypted) {
      throw new Error('Invalid encrypted token format');
    }
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from('gmail-tokens', 'utf8'));
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

// Google OAuth2 client setup
export function createOAuth2Client(): any {
  return new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    process.env.GOOGLE_OAUTH_REDIRECT_URI
  );
}

// Generate Google OAuth URL
export function generateAuthUrl(oauth2Client: any, state: string): string {
  const SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ];
  
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
    state: state,
  });
}

// Exchange authorization code for tokens
export async function exchangeCodeForTokens(
  oauth2Client: any,
  code: string
): Promise<GoogleTokenResponse> {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    return {
      access_token: tokens.access_token!,
      refresh_token: tokens.refresh_token,
      expires_in: tokens.expiry_date ? Math.floor((tokens.expiry_date - Date.now()) / 1000) : 3600,
      token_type: tokens.token_type || 'Bearer',
      scope: tokens.scope || 'https://www.googleapis.com/auth/gmail.readonly',
    };
  } catch (error: any) {
    console.error('Google token error', error?.response?.data ?? error);
    throw error;
  }
}

// Get user info from Google
export async function getUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({ access_token: accessToken });
  
  const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
  const { data } = await oauth2.userinfo.get();
  
  const userInfo: GoogleUserInfo = {
    id: data.id!,
    email: data.email!,
    name: data.name ?? null,
  };
  
  if (data.picture) {
    userInfo.picture = data.picture;
  }
  
  return userInfo;
}

// Create or get user profile in Supabase
export async function createUserProfile(
  supabase: SupabaseClient,
  data: { email: string; name?: string | null }
): Promise<UserProfile> {
  const { data: user, error } = await supabase
    .from('users')
    .upsert({ email: data.email, full_name: data.name ?? null }, { onConflict: 'email' })
    .select()
    .single();
  if (error) throw error;
  return user;
}

// Store encrypted Gmail tokens in Supabase
export async function storeGmailTokens(
  supabase: SupabaseClient,
  userId: string,
  tokens: { access_token: string; refresh_token?: string; expires_in: number }
) {
  const encryptedAccess   = TokenEncryption.encrypt(tokens.access_token);
  const encryptedRefresh  = tokens.refresh_token
      ? TokenEncryption.encrypt(tokens.refresh_token)
      : null;
  const expiryIso = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

  try {
    return await supabase
      .from('users')
      .update({
         gmail_access_token:  encryptedAccess,
         gmail_refresh_token: encryptedRefresh,
         gmail_token_expiry:  expiryIso,
         updated_at:          new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();
  } catch (error) {
    console.error('Supabase token-store error:', error);
    throw error;
  }
}

// Get and decrypt Gmail tokens from Supabase
export async function getGmailTokens(
  supabaseAdmin: SupabaseClient,
  userId: string
): Promise<{ accessToken: string; refreshToken?: string; expiry?: Date } | null> {
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('gmail_access_token, gmail_refresh_token, gmail_token_expiry')
    .eq('id', userId)
    .single();

  if (error || !user?.gmail_access_token) {
    return null;
  }

  try {
    const accessToken = TokenEncryption.decrypt(user.gmail_access_token);
    const refreshToken = user.gmail_refresh_token 
      ? TokenEncryption.decrypt(user.gmail_refresh_token)
      : undefined;
    const expiry = user.gmail_token_expiry ? new Date(user.gmail_token_expiry) : undefined;

    const result: { accessToken: string; refreshToken?: string; expiry?: Date } = {
      accessToken,
    };
    
    if (refreshToken) {
      result.refreshToken = refreshToken;
    }
    
    if (expiry) {
      result.expiry = expiry;
    }
    
    return result;
  } catch (error) {
    throw new Error(`Failed to decrypt Gmail tokens: ${error}`);
  }
}

// Refresh access token using refresh token
export async function refreshAccessToken(
  supabaseAdmin: SupabaseClient,
  userId: string
): Promise<string> {
  const tokens = await getGmailTokens(supabaseAdmin, userId);
  if (!tokens?.refreshToken) {
    throw new Error('No refresh token available');
  }

  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({ refresh_token: tokens.refreshToken });

  try {
    const { credentials } = await oauth2Client.refreshAccessToken();
    
    if (!credentials.access_token) {
      throw new Error('Failed to refresh access token');
    }

    // Store the new access token
    const newTokens: GoogleTokenResponse = {
      access_token: credentials.access_token,
      refresh_token: tokens.refreshToken, // Keep existing refresh token
      expires_in: credentials.expiry_date ? Math.floor((credentials.expiry_date - Date.now()) / 1000) : 3600,
      token_type: 'Bearer',
      scope: 'https://www.googleapis.com/auth/gmail.readonly',
    };

    await storeGmailTokens(supabaseAdmin, userId, newTokens);
    
    return credentials.access_token;
  } catch (error) {
    throw new Error(`Failed to refresh access token: ${error}`);
  }
} 