import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

interface InsightCounts {
  new_lead: number;
  action_item: number;
  urgent_follow_up: number;
}

interface Lead {
  id: string;
  email_id: string;
  content: {
    name?: string;
    company?: string;
    email?: string;
    phone?: string;
    source?: string;
  };
  created_at: string;
}

interface ActionItem {
  id: string;
  email_id: string;
  content: {
    task?: string;
    description?: string;
    priority?: 'high' | 'medium' | 'low';
    due_date?: string;
    assignee?: string;
  };
  created_at: string;
}

interface UrgentFollowup {
  id: string;
  email_id: string;
  content: {
    reason_for_urgency?: string;
    urgency_score?: number;
    contact_name?: string;
    follow_up_action?: string;
    deadline?: string;
  };
  created_at: string;
}

const fetchInsightCounts = async (userId: string): Promise<InsightCounts> => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  const url = `${backendUrl}/api/insights/counts?user_id=${userId}`;
  
  console.log('🔍 Fetching insight counts:', {
    backendUrl,
    userId,
    fullUrl: url,
    env: import.meta.env.VITE_BACKEND_URL
  });

  try {
    const response = await axios.get(url);
    console.log('✅ Insight counts response:', {
      status: response.status,
      data: response.data,
      headers: response.headers
    });
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch insight counts:', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      response: axios.isAxiosError(error) ? {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      } : null,
      request: axios.isAxiosError(error) ? {
        url: error.config?.url,
        method: error.config?.method,
        timeout: error.config?.timeout
      } : null
    });
    throw error;
  }
};

const fetchLeads = async (userId: string): Promise<Lead[]> => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  const response = await axios.post(`${backendUrl}/api/chat/show_new_leads`, { user_id: userId });
  return response.data.leads || [];
};

const fetchActionItems = async (userId: string): Promise<ActionItem[]> => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  const response = await axios.post(`${backendUrl}/api/chat/show_action_items`, { user_id: userId });
  return response.data.action_items || [];
};

const fetchUrgentFollowups = async (userId: string): Promise<UrgentFollowup[]> => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  const response = await axios.post(`${backendUrl}/api/chat/show_urgent_followups`, { user_id: userId });
  return response.data.urgent_followups || [];
};

export const useInsightCounts = (userId: string) => {
  return useQuery({
    queryKey: ['insightCounts', userId],
    queryFn: () => fetchInsightCounts(userId),
    refetchInterval: 20000, // Poll every 20 seconds
    enabled: !!userId, // Only run if userId is provided
    staleTime: 15000, // Consider data stale after 15 seconds
  });
};

export const useLeads = (userId: string) => {
  const queryClient = useQueryClient();
  
  const query = useQuery({
    queryKey: ['leads', userId],
    queryFn: () => fetchLeads(userId),
    enabled: !!userId,
    staleTime: 30000,
  });

  const markAsViewed = useMutation({
    mutationFn: () => fetchLeads(userId), // This API call marks them as viewed
    onSuccess: () => {
      // Invalidate counts to refresh the badge numbers
      queryClient.invalidateQueries({ queryKey: ['insightCounts', userId] });
    },
  });

  return { ...query, markAsViewed };
};

export const useActionItems = (userId: string) => {
  const queryClient = useQueryClient();
  
  const query = useQuery({
    queryKey: ['actionItems', userId],
    queryFn: () => fetchActionItems(userId),
    enabled: !!userId,
    staleTime: 30000,
  });

  const markAsViewed = useMutation({
    mutationFn: () => fetchActionItems(userId), // This API call marks them as viewed
    onSuccess: () => {
      // Invalidate counts to refresh the badge numbers
      queryClient.invalidateQueries({ queryKey: ['insightCounts', userId] });
    },
  });

  return { ...query, markAsViewed };
};

export const useUrgentFollowups = (userId: string) => {
  const queryClient = useQueryClient();
  
  const query = useQuery({
    queryKey: ['urgentFollowups', userId],
    queryFn: () => fetchUrgentFollowups(userId),
    enabled: !!userId,
    staleTime: 30000,
  });

  const markAsViewed = useMutation({
    mutationFn: () => fetchUrgentFollowups(userId), // This API call marks them as viewed
    onSuccess: () => {
      // Invalidate counts to refresh the badge numbers
      queryClient.invalidateQueries({ queryKey: ['insightCounts', userId] });
    },
  });

  return { ...query, markAsViewed };
}; 