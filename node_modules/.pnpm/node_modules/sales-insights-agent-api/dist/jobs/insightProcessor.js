import 'dotenv/config';
import { createSupabaseAdmin } from '../lib/googleAuth.js';
import { callGemini } from '../lib/gemini.js';
import { jsonrepair } from 'jsonrepair';
const supabase = createSupabaseAdmin();
function stripCodeFence(raw) {
    return raw.trim()
        .replace(/^```(?:json)?/i, '')
        .replace(/```$/, '')
        .trim();
}
function safeParse(raw) {
    const cleaned = stripCodeFence(raw);
    try {
        return JSON.parse(cleaned);
    }
    catch {
        // attempt auto-repair
        const repaired = jsonrepair(cleaned);
        return JSON.parse(repaired);
    }
}
function buildPrompt(type, emailJson, userEmail) {
    switch (type) {
        case 'new_lead':
            return `You are an AI sales assistant. Analyze the email JSON:\n${emailJson}\nReturn {"is_new_lead":boolean,"lead_details":{...},"confidence_score_is_lead":float}\nReturn ONLY valid JSON (no markdown, no code fences).`;
        case 'action_item':
            return `Analyze email JSON:\n${emailJson}\nReturn {"action_items":[{...}]}\nReturn ONLY valid JSON (no markdown, no code fences).`;
        case 'urgent_follow_up':
            return `Analyze email JSON:\n${emailJson}\nReturn {"requires_urgent_follow_up":boolean,"reason_for_urgency":string,"urgency_score":int}\nReturn ONLY valid JSON (no markdown, no code fences).`;
        case 'email_summary':
            return `Summarize email concisely (20 words max):\n${emailJson}\nReturn {"summary_text":string}\nReturn ONLY valid JSON (no markdown, no code fences).`;
    }
}
async function processEmail(email) {
    const emailJson = JSON.stringify(email);
    // 1️⃣  Lead identification
    const leadRaw = await callGemini({ prompt: buildPrompt('new_lead', emailJson, email.from_address) });
    const lead = safeParse(leadRaw);
    if (lead.is_new_lead) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'new_lead',
            content: lead.lead_details,
            source_llm: 'Gemini',
            is_new_for_user: true,
        });
    }
    // 2️⃣  Action items
    const aiRaw = await callGemini({ prompt: buildPrompt('action_item', emailJson, email.from_address) });
    const ai = safeParse(aiRaw);
    for (const item of ai.action_items ?? []) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'action_item',
            content: item,
            source_llm: 'Gemini',
            is_new_for_user: true,
        });
    }
    // 3️⃣  Urgent follow-ups
    const ufRaw = await callGemini({ prompt: buildPrompt('urgent_follow_up', emailJson, email.from_address) });
    const uf = safeParse(ufRaw);
    if (uf.requires_urgent_follow_up) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'urgent_follow_up',
            content: uf,
            source_llm: 'Gemini',
            is_new_for_user: true,
        });
    }
    // 4️⃣  Summary (optional)
    const sumRaw = await callGemini({ prompt: buildPrompt('email_summary', emailJson, email.from_address) });
    const sum = safeParse(sumRaw);
    await supabase.from('insights').upsert({
        email_id: email.id,
        user_id: email.user_id,
        insight_type: 'email_summary',
        content: sum,
        source_llm: 'Gemini',
        is_new_for_user: false,
    });
}
async function main() {
    const { data: emails } = await supabase
        .from('emails')
        .select('*')
        .is('processed_at', null) // new emails only
        .limit(20);
    if (!emails)
        return;
    for (const email of emails) {
        try {
            await processEmail(email);
            await supabase.from('emails')
                .update({ processed_at: new Date().toISOString() })
                .eq('id', email.id);
            console.log(`Insights extracted for email ${email.id}`);
        }
        catch (err) {
            console.error(`Insight error for email ${email.id}`, err);
        }
    }
}
main().then(() => process.exit());
//# sourceMappingURL=insightProcessor.js.map