// API client for Sales Insights Agent
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface GeminiPart {
  text?: string;
  functionCall?: {
    name: string;
    args: Record<string, any>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, any>;
  };
}

export interface GeminiContent {
  role: 'user' | 'model' | 'function';
  parts: GeminiPart[];
}

export interface ChatMessageRequest {
  userId: string;
  fullHistory: GeminiContent[];
}

export interface FrontendDisplayInstruction {
  component_name: 'LeadListComponent' | 'ActionItemListComponent' | 'UrgentFollowupListComponent';
  data: any[];
}

export interface ChatMessageResponse {
  role: string;
  content: GeminiPart[];
  display_instruction?: FrontendDisplayInstruction;
}

export interface Lead {
  id: string;
  email_id?: string;
  content: {
    contact_name?: string;
    company_name?: string;
    lead_score?: number;
    contact_info?: string;
    next_steps?: string;
    email?: string;
    phone?: string;
    summary?: string;
    source?: string;
  };
  created_at: string;
}

export interface ActionItem {
  id: string;
  email_id?: string;
  content: {
    task_description?: string;
    priority_level?: string;
    due_date?: string;
    contact_name?: string;
    estimated_time?: string;
    description?: string;
  };
  created_at: string;
}

export interface UrgentFollowup {
  id: string;
  email_id?: string;
  content: {
    reason_for_urgency?: string;
    urgency_score?: number;
    contact_name?: string;
    follow_up_action?: string;
    deadline?: string;
  };
  created_at: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
    console.log(`🔗 API Client initialized with base URL: ${this.baseUrl}`);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`🚀 Making API request: ${config.method || 'GET'} ${url}`);
      const response = await fetch(url, config);
      
      if (!response.ok) {
        console.error(`❌ API request failed: ${response.status} ${response.statusText}`);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`✅ API request successful: ${config.method || 'GET'} ${url}`);
      return data;
    } catch (error) {
      console.error(`💥 API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Health check with connection testing
  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      const result = await this.request('/api/health');
      console.log('🟢 Backend health check passed:', result);
      return result;
    } catch (error) {
      console.error('🔴 Backend health check failed:', error);
      throw error;
    }
  }

  // Test connection method
  async testConnection(): Promise<boolean> {
    try {
      await this.healthCheck();
      return true;
    } catch (error) {
      console.error('🔴 Connection test failed:', error);
      return false;
    }
  }

  // Chat endpoint
  async sendChatMessage(request: ChatMessageRequest): Promise<ChatMessageResponse> {
    return this.request('/api/chat/message', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Convenience methods for quick actions
  async getNewLeads(userId: string): Promise<ChatMessageResponse> {
    return this.sendChatMessage({
      userId,
      fullHistory: [
        {
          role: 'user',
          parts: [{ text: 'Show me new leads that need my attention.' }]
        }
      ]
    });
  }

  async getUrgentEmails(userId: string): Promise<ChatMessageResponse> {
    return this.sendChatMessage({
      userId,
      fullHistory: [
        {
          role: 'user',
          parts: [{ text: 'Are there any urgent emails I need to follow up on?' }]
        }
      ]
    });
  }

  async getTodayActions(userId: string): Promise<ChatMessageResponse> {
    return this.sendChatMessage({
      userId,
      fullHistory: [
        {
          role: 'user',
          parts: [{ text: 'Summarize today\'s top action items and priorities.' }]
        }
      ]
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export types
export type { ChatMessageRequest, ChatMessageResponse, GeminiContent, GeminiPart }; 