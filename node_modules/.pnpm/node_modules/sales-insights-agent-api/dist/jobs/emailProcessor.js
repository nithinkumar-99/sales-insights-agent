import 'dotenv/config';
import { setInterval } from 'node:timers';
import { createSupabaseAdmin } from '../lib/googleAuth.js';
import { mcpFetchEmails } from '../lib/gmail.js';
// 15-minute interval (900_000 ms)
const INTERVAL_MS = 15 * 60 * 1000;
async function runOnce() {
    const supabase = createSupabaseAdmin();
    // Fetch users who have connected Gmail
    const { data: users, error } = await supabase
        .from('users')
        .select('id, email, gmail_refresh_token')
        .not('gmail_refresh_token', 'is', null);
    if (error) {
        console.error('User query error:', error);
        return;
    }
    for (const u of users) {
        try {
            const emails = await mcpFetchEmails(supabase, u.id, 10);
            console.log(`Fetched ${emails.length} mails for ${u.email}`);
            for (const em of emails) {
                await supabase
                    .from('emails')
                    .upsert({
                    user_id: u.id,
                    gmail_message_id: em.gmail_message_id,
                    gmail_thread_id: em.gmail_thread_id,
                    subject: em.subject,
                    sender_email: em.from_address,
                    received_at: em.date_received_iso,
                    body_text_content: em.body_text_plain
                }, { onConflict: 'user_id,gmail_message_id' });
            }
        }
        catch (err) {
            console.error(`Error ingesting mail for ${u.email}:`, err);
        }
    }
}
// run immediately, then on interval
runOnce().catch(console.error);
setInterval(runOnce, INTERVAL_MS);
//# sourceMappingURL=emailProcessor.js.map