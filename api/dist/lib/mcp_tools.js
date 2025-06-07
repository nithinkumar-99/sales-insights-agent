// Tool description for the LLM
export const getNewLeadsToolDefinition = {
    name: 'get_new_leads',
    description: 'Fetches new, unread sales leads for the current user. Returns a list of leads or a message if none are found.',
    parameters: {
        type: 'object',
        properties: {
        // No specific parameters required by the LLM for this version of get_new_leads
        // If you wanted to add, e.g., a limit:
        // "limit": { "type": "integer", "description": "Maximum number of leads to return." }
        },
        // required: [] // if any properties were mandatory
    },
};
export async function get_new_leads(supabase, userId) {
    console.log(`[MCP Tool: get_new_leads] Called for userId: ${userId}`);
    const { data: leadsData, error } = await supabase
        .from('insights')
        .select('id, email_id, content, created_at')
        .eq('user_id', userId)
        .eq('insight_type', 'new_lead')
        .eq('is_new_for_user', true)
        .order('created_at', { ascending: false })
        .limit(10);
    if (error) {
        console.error('[MCP Tool: get_new_leads] Supabase error:', error);
        // For LLM, better to return empty or a specific error structure it understands
        // For now, let's return empty array on error, LLM can say something went wrong.
        return [];
    }
    if (!leadsData || leadsData.length === 0) {
        console.log('[MCP Tool: get_new_leads] No new leads found.');
        return [];
    }
    // Mark these leads as "seen"
    const leadIds = leadsData.map(lead => lead.id);
    const { error: updateError } = await supabase
        .from('insights')
        .update({ is_new_for_user: false, updated_at: new Date().toISOString() })
        .in('id', leadIds)
        .eq('user_id', userId);
    if (updateError) {
        console.error('[MCP Tool: get_new_leads] Error marking leads as seen:', updateError);
        // Non-critical for returning data, but good to log
    }
    console.log(`[MCP Tool: get_new_leads] Found ${leadsData.length} leads.`);
    // Ensure mapping to LeadForTool, especially the content part
    return leadsData.map(lead => ({
        id: lead.id,
        email_id: lead.email_id,
        created_at: lead.created_at,
        // IMPORTANT: Ensure lead.content from DB matches LeadContent structure
        // or transform it here. Assume direct match for now.
        content: lead.content,
    }));
}
export const getActionItemsToolDefinition = {
    name: 'get_action_items',
    description: 'Fetches new, unread action items for the current user. Returns a list of action items or a message if none are found.',
    parameters: {
        type: 'object',
        properties: {
        // "contact_name": { // Example if you wanted filtering by contact
        //   "type": "string",
        //   "description": "The name of a contact to filter action items for, if specified in the user's query."
        // }
        },
        // required: []
    },
};
export async function get_action_items(supabase, userId) {
    console.log(`[MCP Tool: get_action_items] Called for userId: ${userId}`);
    let query = supabase
        .from('insights')
        .select('id, email_id, content, created_at')
        .eq('user_id', userId)
        .eq('insight_type', 'action_item')
        .eq('is_new_for_user', true);
    // Example of using a parameter if LLM supplied it for filtering:
    // if (params?.contact_name) {
    //   query = query.ilike('content->>contact_name', `%${params.contact_name}%`); // Supabase JSONB query
    // }
    const { data: itemsData, error } = await query
        .order('created_at', { ascending: false })
        .limit(10);
    if (error) {
        console.error('[MCP Tool: get_action_items] Supabase error:', error);
        return [];
    }
    if (!itemsData || itemsData.length === 0) {
        console.log('[MCP Tool: get_action_items] No new action items found.');
        return [];
    }
    const itemIds = itemsData.map(item => item.id);
    await supabase
        .from('insights')
        .update({ is_new_for_user: false, updated_at: new Date().toISOString() })
        .in('id', itemIds)
        .eq('user_id', userId);
    console.log(`[MCP Tool: get_action_items] Found ${itemsData.length} items.`);
    return itemsData.map(item => ({
        id: item.id,
        email_id: item.email_id,
        created_at: item.created_at,
        content: item.content, // Ensure mapping/structure
    }));
}
export const getUrgentFollowupsToolDefinition = {
    name: 'get_urgent_followups',
    description: 'Fetches new, unread urgent follow-ups for the current user. Returns a list of urgent follow-ups or a message if none are found.',
    parameters: {
        type: 'object',
        properties: {
        // No specific parameters required by the LLM for this version
        },
        // required: []
    },
};
export async function get_urgent_followups(supabase, userId) {
    console.log(`[MCP Tool: get_urgent_followups] Called for userId: ${userId}`);
    const { data: followupsData, error } = await supabase
        .from('insights')
        .select('id, email_id, content, created_at')
        .eq('user_id', userId)
        .eq('insight_type', 'urgent_follow_up')
        .eq('is_new_for_user', true)
        .order('created_at', { ascending: false })
        .limit(10);
    if (error) {
        console.error('[MCP Tool: get_urgent_followups] Supabase error:', error);
        return [];
    }
    if (!followupsData || followupsData.length === 0) {
        console.log('[MCP Tool: get_urgent_followups] No new urgent follow-ups found.');
        return [];
    }
    const followupIds = followupsData.map(item => item.id);
    await supabase
        .from('insights')
        .update({ is_new_for_user: false, updated_at: new Date().toISOString() })
        .in('id', followupIds)
        .eq('user_id', userId);
    console.log(`[MCP Tool: get_urgent_followups] Found ${followupsData.length} items.`);
    return followupsData.map(item => ({
        id: item.id,
        email_id: item.email_id,
        created_at: item.created_at,
        content: item.content,
    }));
}
//# sourceMappingURL=mcp_tools.js.map