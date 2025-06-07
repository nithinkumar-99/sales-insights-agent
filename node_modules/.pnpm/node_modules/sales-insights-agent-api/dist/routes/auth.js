import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import { createOAuth2Client, generateAuthUrl, exchangeCodeForTokens, getUserInfo, createUserProfile, storeGmailTokens, getGmailTokens, createSupabaseAdmin, } from '../lib/googleAuth.js';
// Encryption utilities for Gmail tokens
class TokenEncryption {
    static getEncryptionKey() {
        const key = process.env.ENCRYPTION_KEY_GMAIL_TOKENS;
        if (!key || key.length !== 64) {
            throw new Error('ENCRYPTION_KEY_GMAIL_TOKENS must be a 64-character hex string (32 bytes)');
        }
        return Buffer.from(key, 'hex');
    }
    static encrypt(text) {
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
    static decrypt(encryptedText) {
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
const authRoutes = async (fastify) => {
    // Validate required environment variables
    const requiredEnvVars = [
        'GOOGLE_OAUTH_CLIENT_ID',
        'GOOGLE_OAUTH_CLIENT_SECRET',
        'GOOGLE_OAUTH_REDIRECT_URI',
        'ENCRYPTION_KEY_GMAIL_TOKENS'
    ];
    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            throw new Error(`Missing required environment variable: ${envVar}`);
        }
    }
    // GET /api/auth/google/initiate - Redirect user to Google consent screen
    fastify.get('/google/initiate', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            // For now, we'll use a query parameter for user identification
            // In production, this would come from JWT token validation
            const { user_email } = request.query;
            if (!user_email) {
                return reply.status(400).send({
                    error: 'Missing user_email parameter. In production, this would come from JWT token.'
                });
            }
            // Ensure user profile exists in Supabase
            try {
                await createUserProfile(supabaseAdmin, {
                    email: user_email,
                    name: user_email.split('@')[0] || 'User', // Fallback name
                });
            }
            catch (err) {
                fastify.log.error(err);
                return reply.status(500).send({ error: 'Failed to create user profile' });
            }
            // Generate state parameter for CSRF protection
            const state = randomBytes(32).toString('hex');
            // Create OAuth2 client and generate auth URL
            const oauth2Client = createOAuth2Client();
            const authUrl = generateAuthUrl(oauth2Client, state);
            fastify.log.info('Initiating Google OAuth flow', {
                user_email,
                state: state.substring(0, 8) + '...' // Log partial state for debugging
            });
            // Redirect to Google consent screen
            return reply.redirect(302, authUrl);
        }
        catch (error) {
            fastify.log.error('Error initiating Google OAuth:', error);
            return reply.status(500).send({ error: 'Failed to initiate OAuth flow' });
        }
    });
    // GET /api/auth/google/callback - Exchange code for tokens
    fastify.get('/google/callback', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { code, state, error } = request.query;
            // Handle OAuth errors from Google
            if (error) {
                fastify.log.error('OAuth error from Google:', error);
                return reply.status(400).send({ error: `OAuth error: ${error}` });
            }
            if (!code) {
                return reply.status(400).send({ error: 'Missing authorization code' });
            }
            if (!state) {
                return reply.status(400).send({ error: 'Missing state parameter' });
            }
            // Create OAuth2 client
            const oauth2Client = createOAuth2Client();
            // Exchange authorization code for tokens
            let tokens;
            try {
                tokens = await exchangeCodeForTokens(oauth2Client, code);
            }
            catch (error) {
                fastify.log.error('Token exchange failed:', error);
                return reply.status(400).send({ error: 'Failed to exchange authorization code for tokens' });
            }
            // Get user info from Google using access token
            let userInfo;
            try {
                userInfo = await getUserInfo(tokens.access_token);
            }
            catch (error) {
                fastify.log.error('Failed to get user info from Google:', error);
                return reply.status(400).send({ error: 'Failed to get user information from Google' });
            }
            // Ensure user profile exists in Supabase (createUserProfile helper)
            let userProfile;
            try {
                userProfile = await createUserProfile(supabaseAdmin, userInfo);
            }
            catch (error) {
                fastify.log.error('Error creating/getting user profile:', error);
                return reply.status(500).send({ error: 'Failed to create user profile' });
            }
            // Store encrypted tokens in Supabase
            try {
                await storeGmailTokens(supabaseAdmin, userProfile.id, tokens);
            }
            catch (error) {
                fastify.log.error('storeGmailTokens error:', error);
                fastify.log.error('Error storing Gmail tokens:', error);
                return reply.status(500).send({ error: 'Failed to store Gmail tokens' });
            }
            fastify.log.info('Successfully completed Gmail OAuth flow', {
                userId: userProfile.id,
                email: userInfo.email,
                hasRefreshToken: !!tokens.refresh_token
            });
            // Return success response as specified
            return reply.status(200).send({
                connected: true
            });
        }
        catch (error) {
            fastify.log.error('Unexpected error in OAuth callback:', error);
            return reply.status(500).send({ error: 'OAuth callback failed' });
        }
    });
    // GET /api/auth/google/status - Check Gmail connection status (bonus endpoint)
    fastify.get('/google/status', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { user_id } = request.query;
            if (!user_id) {
                return reply.status(400).send({ error: 'Missing user_id parameter' });
            }
            const tokens = await getGmailTokens(supabaseAdmin, user_id);
            if (!tokens) {
                return reply.status(200).send({
                    connected: false,
                    token_expired: true,
                });
            }
            const isTokenExpired = tokens.expiry ? tokens.expiry < new Date() : true;
            return reply.status(200).send({
                connected: true,
                token_expired: isTokenExpired,
                token_expiry: tokens.expiry?.toISOString(),
                has_refresh_token: !!tokens.refreshToken,
            });
        }
        catch (error) {
            fastify.log.error('Error checking Gmail status:', error);
            return reply.status(500).send({ error: 'Failed to check Gmail status' });
        }
    });
    // DELETE /api/auth/google/disconnect - Disconnect Gmail (bonus endpoint)
    fastify.delete('/google/disconnect', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { user_id } = request.query;
            if (!user_id) {
                return reply.status(400).send({ error: 'Missing user_id parameter' });
            }
            // Clear Gmail tokens from database
            const { error } = await supabaseAdmin
                .from('users')
                .update({
                gmail_access_token: null,
                gmail_refresh_token: null,
                gmail_token_expiry: null,
                updated_at: new Date().toISOString(),
            })
                .eq('id', user_id);
            if (error) {
                fastify.log.error('Error disconnecting Gmail:', error);
                return reply.status(500).send({ error: 'Failed to disconnect Gmail' });
            }
            fastify.log.info('Successfully disconnected Gmail', { userId: user_id });
            return reply.status(200).send({
                connected: false,
                message: 'Gmail successfully disconnected'
            });
        }
        catch (error) {
            fastify.log.error('Error disconnecting Gmail:', error);
            return reply.status(500).send({ error: 'Failed to disconnect Gmail' });
        }
    });
};
export default authRoutes;
//# sourceMappingURL=auth.js.map