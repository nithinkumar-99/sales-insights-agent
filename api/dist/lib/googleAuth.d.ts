import 'dotenv/config';
import { SupabaseClient } from '@supabase/supabase-js';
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
export declare function createSupabaseAdmin(): SupabaseClient;
export declare class TokenEncryption {
    private static getEncryptionKey;
    static encrypt(text: string): string;
    static decrypt(encryptedText: string): string;
}
export declare function createOAuth2Client(): google.auth.OAuth2;
export declare function generateAuthUrl(oauth2Client: any, state: string): string;
export declare function exchangeCodeForTokens(oauth2Client: any, code: string): Promise<GoogleTokenResponse>;
export declare function getUserInfo(accessToken: string): Promise<GoogleUserInfo>;
export declare function createUserProfile(supabase: SupabaseClient, data: {
    email: string;
    name?: string | null;
}): Promise<UserProfile>;
export declare function storeGmailTokens(supabase: SupabaseClient, userId: string, tokens: {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
}): Promise<import("@supabase/supabase-js").PostgrestSingleResponse<any>>;
export declare function getGmailTokens(supabaseAdmin: SupabaseClient, userId: string): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiry?: Date;
} | null>;
export declare function refreshAccessToken(supabaseAdmin: SupabaseClient, userId: string): Promise<string>;
//# sourceMappingURL=googleAuth.d.ts.map