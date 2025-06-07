import 'dotenv/config';
import { createSupabaseAdmin } from '../lib/googleAuth.js';
import { callGeminiMcp } from '../lib/gemini.js';
const supabase = createSupabaseAdmin();
// Tool Schemas (Function Declarations for Gemini)
const LEAD_TOOL_SCHEMA = {
    name: 'extract_lead_details',
    description: 'Identifies if an email contains a new lead and extracts relevant details.',
    parameters: {
        type: 'object',
        properties: {
            is_new_lead: { type: 'boolean', description: 'True if a new lead is identified.' },
            lead_details: {
                type: 'object',
                description: 'Object containing details of the lead.',
                properties: {
                    contact_name: { type: 'string' },
                    contact_email: { type: 'string' },
                    company: { type: 'string' },
                    summary: { type: 'string', description: 'Brief summary of the lead or opportunity.' },
                    phone: { type: 'string' },
                    source: { type: 'string', description: 'How the lead was generated (e.g., email inquiry, website form).' },
                },
            },
            confidence_score_is_lead: { type: 'number', description: 'Confidence score (0.0-1.0) that this is a new lead.' },
        },
        required: ['is_new_lead', 'confidence_score_is_lead'],
    },
};
const ACTION_ITEM_TOOL_SCHEMA = {
    name: 'extract_action_items',
    description: 'Extracts action items or tasks from an email.',
    parameters: {
        type: 'object',
        properties: {
            action_items: {
                type: 'array',
                description: 'A list of action items found in the email.',
                items: {
                    type: 'object',
                    properties: {
                        task: { type: 'string', description: 'The specific action item or task.' },
                        due_date_suggestion: { type: 'string', description: 'Suggested due date if mentioned or implied.' },
                        context: { type: 'string', description: 'Context or reason for the action item.' },
                        priority: { type: 'string', description: 'Priority of the task (e.g., High, Medium, Low).' },
                        assignee: { type: 'string', description: 'Suggested assignee if mentioned or implied.' },
                    },
                    required: ['task'],
                },
            },
        },
        required: ['action_items'],
    },
};
const URGENT_FOLLOW_UP_TOOL_SCHEMA = {
    name: 'extract_urgent_follow_up',
    description: 'Determines if an email requires an urgent follow-up.',
    parameters: {
        type: 'object',
        properties: {
            requires_urgent_follow_up: { type: 'boolean', description: 'True if urgent follow-up is needed.' },
            reason_for_urgency: { type: 'string', description: 'Explanation of why the follow-up is urgent.' },
            urgency_score: { type: 'integer', description: 'A score from 1 (low) to 5 (high) indicating urgency.' },
        },
        required: ['requires_urgent_follow_up', 'urgency_score'],
    },
};
const EMAIL_SUMMARY_TOOL_SCHEMA = {
    name: 'summarize_email',
    description: 'Summarizes the email content concisely.',
    parameters: {
        type: 'object',
        properties: {
            summary_text: { type: 'string', description: 'A concise summary of the email, maximum 20 words.' },
        },
        required: ['summary_text'],
    },
};
async function processEmail(email) {
    const emailContent = `From: ${email.from_address}\nTo: ${email.to_address}\nSubject: ${email.subject}\n\n${email.body_text}`;
    // 1️⃣  Lead identification
    const leadConversationHistory = [
        { role: 'user', parts: [{ text: `Analyze the following email content and determine if it represents a new lead. Use the "extract_lead_details" tool to provide the information.\n\nEmail Content:\n${emailContent}` }] },
    ];
    const leadResponse = await callGeminiMcp(leadConversationHistory, [LEAD_TOOL_SCHEMA]);
    const leadData = leadResponse.functionCall?.args;
    if (leadData && leadData.is_new_lead) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'new_lead',
            content: leadData.lead_details, // lead_details is now an object
            source_llm: 'Gemini',
            is_new_for_user: true,
            confidence: leadData.confidence_score_is_lead,
        });
    }
    // 2️⃣  Action items
    const actionConversationHistory = [
        { role: 'user', parts: [{ text: `Analyze the following email content and extract any action items. Use the "extract_action_items" tool.\n\nEmail Content:\n${emailContent}` }] },
    ];
    const actionResponse = await callGeminiMcp(actionConversationHistory, [ACTION_ITEM_TOOL_SCHEMA]);
    const actionItemData = actionResponse.functionCall?.args;
    if (actionItemData && actionItemData.action_items) {
        for (const item of actionItemData.action_items) {
            await supabase.from('insights').upsert({
                email_id: email.id,
                user_id: email.user_id,
                insight_type: 'action_item',
                content: item, // item is already an object with the correct structure
                source_llm: 'Gemini',
                is_new_for_user: true,
            });
        }
    }
    // 3️⃣  Urgent follow-ups
    const urgentConversationHistory = [
        { role: 'user', parts: [{ text: `Analyze the following email content to determine if it requires an urgent follow-up. Use the "extract_urgent_follow_up" tool.\n\nEmail Content:\n${emailContent}` }] },
    ];
    const urgentResponse = await callGeminiMcp(urgentConversationHistory, [URGENT_FOLLOW_UP_TOOL_SCHEMA]);
    const urgentData = urgentResponse.functionCall?.args;
    if (urgentData && urgentData.requires_urgent_follow_up) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'urgent_follow_up',
            content: {
                reason: urgentData.reason_for_urgency,
                urgency_score: urgentData.urgency_score,
            },
            source_llm: 'Gemini',
            is_new_for_user: true,
            confidence: urgentData.urgency_score / 5, // Example: normalize urgency score to confidence
        });
    }
    // 4️⃣  Summary
    const summaryConversationHistory = [
        { role: 'user', parts: [{ text: `Summarize the following email content in 20 words or less. Use the "summarize_email" tool.\n\nEmail Content:\n${emailContent}` }] },
    ];
    const summaryResponse = await callGeminiMcp(summaryConversationHistory, [EMAIL_SUMMARY_TOOL_SCHEMA]);
    const summaryData = summaryResponse.functionCall?.args;
    if (summaryData && summaryData.summary_text) {
        await supabase.from('insights').upsert({
            email_id: email.id,
            user_id: email.user_id,
            insight_type: 'email_summary',
            content: { summary: summaryData.summary_text }, // Store as an object
            source_llm: 'Gemini',
            is_new_for_user: false, // Summaries are not typically "new"
        });
    }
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