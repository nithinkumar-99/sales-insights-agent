import { useState, useEffect, useCallback } from 'react';

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  messageCount?: number;
}

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

// Use relative URLs to leverage Vite proxy in development and work in production
const API_BASE_URL = '';
const USER_ID = '0fd1c464-815f-40c4-ace8-bd8a69c242d2'; // Default user ID

export const useConversations = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<ConversationWithMessages | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all conversations
  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[FETCH] Fetching conversations from server...');
      const response = await fetch(`${API_BASE_URL}/api/conversations/?user_id=${USER_ID}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch conversations: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log(`[FETCH] Received ${data.length} conversations from server`);
      
      // Ensure no duplicates and sort by last message time
      const uniqueConversations = data.reduce((acc: any[], conv: any) => {
        if (!acc.find(existing => existing.id === conv.id)) {
          acc.push(conv);
        }
        return acc;
      }, []).sort((a: any, b: any) => 
        new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      );
      
      console.log(`[FETCH] Setting ${uniqueConversations.length} unique conversations`);
      setConversations(uniqueConversations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch conversations');
      console.error('[FETCH] Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch a specific conversation with messages
  const fetchConversation = useCallback(async (conversationId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/api/conversations/${conversationId}?user_id=${USER_ID}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch conversation: ${response.statusText}`);
      }
      
      const data = await response.json();
      setCurrentConversation(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch conversation');
      console.error('Error fetching conversation:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new conversation
  const createConversation = useCallback(async (title: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/api/conversations/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          userId: USER_ID,
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create conversation: ${response.statusText}`);
      }
      
      const newConversation = await response.json();
      setConversations(prev => [newConversation, ...prev]);
      return newConversation;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create conversation');
      console.error('Error creating conversation:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update conversation
  const updateConversation = useCallback(async (conversationId: string, updates: { title?: string; is_archived?: boolean }) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/api/conversations/${conversationId}?user_id=${USER_ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update conversation: ${response.statusText}`);
      }
      
      const updatedConversation = await response.json();
      setConversations(prev => 
        prev.map(conv => conv.id === conversationId ? updatedConversation : conv)
      );
      
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(prev => prev ? { ...prev, ...updatedConversation } : null);
      }
      
      return updatedConversation;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update conversation');
      console.error('Error updating conversation:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [currentConversation]);

  // Delete conversation
  const deleteConversation = useCallback(async (conversationId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`[DELETE] Attempting to delete conversation: ${conversationId}`);
      
      // Optimistically update UI first
      const originalConversations = conversations;
      setConversations(prev => {
        const filtered = prev.filter(conv => conv.id !== conversationId);
        console.log(`[DELETE] Optimistic update - before: ${prev.length}, after: ${filtered.length}`);
        return filtered;
      });
      
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(null);
      }
      
      // Then make the API call
      const response = await fetch(`${API_BASE_URL}/api/conversations/${conversationId}?user_id=${USER_ID}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        // Revert optimistic update on error
        console.error(`[DELETE] API call failed, reverting optimistic update`);
        setConversations(originalConversations);
        
        const errorText = await response.text();
        console.error('Delete response error:', response.status, errorText);
        throw new Error(`Failed to delete conversation: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      const responseData = await response.json();
      console.log(`[DELETE] API success:`, responseData);
      console.log(`[DELETE] Successfully deleted conversation: ${conversationId}`);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete conversation';
      setError(errorMessage);
      console.error('[DELETE] Error deleting conversation:', err);
      
      // Refresh from server to ensure consistency after error
      console.log('[DELETE] Refreshing conversations from server due to error');
      fetchConversations();
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [conversations, currentConversation, fetchConversations]);

  // Add message to conversation
  const addMessage = useCallback(async (conversationId: string, role: 'user' | 'assistant' | 'system', content: string, metadata?: Record<string, any>) => {
    try {
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/api/conversations/${conversationId}/messages?user_id=${USER_ID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId,
          role,
          content,
          metadata: metadata || {},
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to add message: ${response.statusText}`);
      }
      
      const newMessage = await response.json();
      
      // Update current conversation if it matches
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(prev => prev ? {
          ...prev,
          messages: [...prev.messages, newMessage],
          lastMessageAt: newMessage.createdAt,
        } : null);
      }
      
      // Update conversations list to reflect new last message time
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, lastMessageAt: newMessage.createdAt }
            : conv
        ).sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
      );
      
      return newMessage;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add message');
      console.error('Error adding message:', err);
      return null;
    }
  }, [currentConversation]);

  // Load conversations on mount
  useEffect(() => {
    console.log('[EFFECT] Initial conversations fetch on mount');
    fetchConversations();
  }, [fetchConversations]);

  // Debug: Log when conversations state changes
  useEffect(() => {
    console.log(`[STATE] Conversations updated: ${conversations.length} conversations`, 
      conversations.map(c => ({ id: c.id.slice(0, 8), title: c.title })));
  }, [conversations]);

  return {
    conversations,
    currentConversation,
    loading,
    error,
    fetchConversations,
    fetchConversation,
    createConversation,
    updateConversation,
    deleteConversation,
    addMessage,
    setCurrentConversation,
  };
}; 