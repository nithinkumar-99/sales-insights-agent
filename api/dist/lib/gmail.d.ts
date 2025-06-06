import { SupabaseClient } from '@supabase/supabase-js';
export interface EmailContextModel {
    gmail_message_id: string;
    gmail_thread_id: string;
    subject?: string;
    from_address: string;
    from_name?: string;
    to_addresses: string[];
    cc_addresses?: string[];
    date_received_iso: string;
    body_text_plain: string;
    attachments_summary?: Array<{
        filename: string;
        mime_type: string;
        size_bytes: number;
    }>;
    user_profile_context?: {
        user_email: string;
        user_name?: string;
        user_key_contacts?: string[];
    };
    thread_context_summary?: string;
}
export declare function mcpFetchEmails(supabaseAdmin: SupabaseClient, userId: string, max?: number): Promise<EmailContextModel[]>;
//# sourceMappingURL=gmail.d.ts.map