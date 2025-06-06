import { SupabaseClient } from '@supabase/supabase-js';
export interface LeadContent {
    contact_name?: string;
    company?: string;
    contact_email?: string;
    summary?: string;
    phone?: string;
    source?: string;
}
export interface LeadForTool {
    id: string;
    email_id: string | null;
    created_at: string;
    content: LeadContent;
}
export declare const getNewLeadsToolDefinition: {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {};
    };
};
export declare function get_new_leads(supabase: SupabaseClient, userId: string): Promise<LeadForTool[]>;
export interface ActionItemContent {
    task?: string;
    due_date_suggestion?: string;
    context?: string;
    priority?: 'high' | 'medium' | 'low';
    description?: string;
    assignee?: string;
}
export interface ActionItemForTool {
    id: string;
    email_id: string | null;
    created_at: string;
    content: ActionItemContent;
}
export declare const getActionItemsToolDefinition: {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {};
    };
};
export declare function get_action_items(supabase: SupabaseClient, userId: string): Promise<ActionItemForTool[]>;
//# sourceMappingURL=mcp_tools.d.ts.map