import { google } from 'googleapis';
import { getGmailTokens, createOAuth2Client, storeGmailTokens } from './googleAuth.js';
// Helper function to strip HTML and convert to plain text
function stripHtmlToPlainText(html) {
    if (!html)
        return '';
    // Basic HTML stripping - remove tags and decode entities
    return html
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
}
// Helper function to decode base64url
function decodeBase64Url(str) {
    // Add padding if needed
    const padding = '='.repeat((4 - (str.length % 4)) % 4);
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/') + padding;
    return Buffer.from(base64, 'base64').toString('utf-8');
}
// Helper function to extract email body from Gmail message parts
function extractEmailBody(parts) {
    if (!parts || parts.length === 0)
        return '';
    for (const part of parts) {
        // Check for nested parts first
        if (part.parts) {
            const nestedBody = extractEmailBody(part.parts);
            if (nestedBody)
                return nestedBody;
        }
        // Look for text/plain content
        if (part.mimeType === 'text/plain' && part.body?.data) {
            return decodeBase64Url(part.body.data);
        }
    }
    // Fallback to text/html if no plain text found
    for (const part of parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
            const htmlContent = decodeBase64Url(part.body.data);
            return stripHtmlToPlainText(htmlContent);
        }
    }
    return '';
}
// Helper function to extract attachments summary
function extractAttachmentsSummary(parts) {
    if (!parts)
        return [];
    const attachments = [];
    for (const part of parts) {
        // Check nested parts
        if (part.parts) {
            attachments.push(...extractAttachmentsSummary(part.parts));
        }
        // Check if this part is an attachment
        if (part.filename && part.body?.size && part.mimeType !== 'text/plain' && part.mimeType !== 'text/html') {
            attachments.push({
                filename: part.filename,
                mime_type: part.mimeType,
                size_bytes: parseInt(part.body.size, 10) || 0,
            });
        }
    }
    return attachments;
}
// Helper function to parse email addresses from header
function parseEmailAddresses(headerValue) {
    if (!headerValue)
        return [];
    // Simple email extraction - matches email@domain.com patterns
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    const matches = headerValue.match(emailRegex);
    return matches || [];
}
// Helper function to extract name from email header (e.g., "John Doe <john@example.com>")
function extractNameFromEmailHeader(headerValue) {
    if (!headerValue)
        return undefined;
    const nameMatch = headerValue.match(/^([^<]+)<.*>$/);
    if (nameMatch && nameMatch[1]) {
        return nameMatch[1].trim().replace(/^["']|["']$/g, ''); // Remove quotes
    }
    return undefined;
}
// Main function to fetch emails using Gmail API
export async function mcpFetchEmails(supabaseAdmin, userId, max = 10) {
    try {
        // Get and decrypt Gmail tokens
        const tokens = await getGmailTokens(supabaseAdmin, userId);
        if (!tokens || !tokens.refreshToken) {
            throw new Error('No Gmail refresh token found for user');
        }
        // Create OAuth2 client and set credentials
        const oauth2Client = createOAuth2Client();
        oauth2Client.setCredentials({
            refresh_token: tokens.refreshToken,
            access_token: tokens.accessToken,
        });
        // Refresh access token if needed
        if (!tokens.accessToken || (tokens.expiry && tokens.expiry < new Date())) {
            try {
                const { credentials } = await oauth2Client.refreshAccessToken();
                if (credentials.access_token) {
                    // Store the new access token
                    await storeGmailTokens(supabaseAdmin, userId, {
                        access_token: credentials.access_token,
                        refresh_token: tokens.refreshToken,
                        expires_in: credentials.expiry_date ? Math.floor((credentials.expiry_date - Date.now()) / 1000) : 3600,
                    });
                    oauth2Client.setCredentials(credentials);
                }
            }
            catch (refreshError) {
                console.error('Failed to refresh Gmail access token:', refreshError);
                throw new Error('Failed to refresh Gmail access token');
            }
        }
        // Initialize Gmail API
        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        // Fetch message list from INBOX
        const listResponse = await gmail.users.messages.list({
            userId: 'me',
            labelIds: ['INBOX'],
            maxResults: max,
        });
        const messages = listResponse.data.messages || [];
        const emailContextModels = [];
        // Fetch full details for each message
        for (const message of messages) {
            if (!message.id)
                continue;
            try {
                const messageResponse = await gmail.users.messages.get({
                    userId: 'me',
                    id: message.id,
                    format: 'full',
                });
                const messageData = messageResponse.data;
                if (!messageData.payload)
                    continue;
                // Extract headers
                const headers = messageData.payload.headers || [];
                const getHeader = (name) => headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value || '';
                const fromHeader = getHeader('from');
                const toHeader = getHeader('to');
                const ccHeader = getHeader('cc');
                const subjectHeader = getHeader('subject');
                const dateHeader = getHeader('date');
                // Parse email addresses
                const fromAddresses = parseEmailAddresses(fromHeader);
                const toAddresses = parseEmailAddresses(toHeader);
                const ccAddresses = parseEmailAddresses(ccHeader);
                // Extract email body
                const parts = messageData.payload.parts || [messageData.payload];
                const bodyText = extractEmailBody(parts);
                // Extract attachments
                const attachments = extractAttachmentsSummary(parts);
                // Convert date to ISO string
                let dateReceivedIso;
                try {
                    dateReceivedIso = new Date(dateHeader).toISOString();
                }
                catch {
                    dateReceivedIso = new Date(parseInt(messageData.internalDate || '0')).toISOString();
                }
                // Build EmailContextModel
                const emailContext = {
                    gmail_message_id: messageData.id,
                    gmail_thread_id: messageData.threadId,
                    from_address: fromAddresses[0] || '',
                    to_addresses: toAddresses,
                    date_received_iso: dateReceivedIso,
                    body_text_plain: bodyText,
                };
                // Add optional fields only if they have values
                if (subjectHeader.trim()) {
                    emailContext.subject = subjectHeader.trim();
                }
                const fromName = extractNameFromEmailHeader(fromHeader);
                if (fromName) {
                    emailContext.from_name = fromName;
                }
                if (ccAddresses.length > 0) {
                    emailContext.cc_addresses = ccAddresses;
                }
                if (attachments.length > 0) {
                    emailContext.attachments_summary = attachments;
                }
                emailContextModels.push(emailContext);
            }
            catch (messageError) {
                console.error(`Failed to fetch message ${message.id}:`, messageError);
                // Continue with other messages
            }
        }
        return emailContextModels;
    }
    catch (error) {
        console.error('Gmail MCP fetch error:', error);
        throw error;
    }
}
//# sourceMappingURL=gmail.js.map