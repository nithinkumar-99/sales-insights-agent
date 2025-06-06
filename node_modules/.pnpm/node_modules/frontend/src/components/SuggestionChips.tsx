import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

interface SuggestionChipConfig {
  label: string;
  command: string;
  countKey: 'new_lead' | 'action_item' | 'urgent_follow_up';
}

// Configuration for the chips - removed icons for ChatGPT look
const CHIPS_CONFIG: SuggestionChipConfig[] = [
  { label: 'Show me new leads', command: '/show_new_leads', countKey: 'new_lead' },
  { label: 'What action items need attention?', command: '/show_action_items', countKey: 'action_item' },
  { label: 'Show urgent follow-ups', command: '/show_urgent_followups', countKey: 'urgent_follow_up' },
];

interface InsightCountsResponse {
  new_lead: number;
  action_item: number;
  urgent_follow_up: number;
}

interface SuggestionChipsProps {
  userId: string;
  onChipClick: (command: string) => void; // Callback to handle chip clicks
}

export const SuggestionChips: React.FC<SuggestionChipsProps> = ({ userId, onChipClick }) => {
  // Fetch insight counts using @tanstack/react-query
  const { data: insightCounts, isLoading, error } = useQuery<InsightCountsResponse, Error>({
    queryKey: ['insightCounts', userId],
    queryFn: async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/insights/counts`, {
          params: { userId },
          timeout: 5000,
        });
        return response.data;
      } catch (error: any) {
        console.warn('Backend API not available for insight counts:', error.message);
        // Return default counts when backend is not available
        return {
          new_lead: 0,
          action_item: 0,
          urgent_follow_up: 0,
        };
      }
    },
    refetchInterval: 30000,
    staleTime: 15000,
    retry: false,
  });

  const handleChipClick = (command: string) => {
    onChipClick(command);
  };

  if (error) {
    console.error("Error fetching insight counts:", error.message);
  }
  
  // Don't render chips if still loading initial counts and there's no data yet
  if (isLoading && !insightCounts) {
     return <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0', height: '56px' }}></div>;
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'flex-start',
      flexWrap: 'wrap',
      gap: '8px',
      padding: '0px 24px 20px 24px',
      maxWidth: '800px',
      margin: '0 auto',
    }}>
      {CHIPS_CONFIG.map((chip) => {
        const count = insightCounts?.[chip.countKey as keyof InsightCountsResponse] || 0;

        return (
          <button
            key={chip.command}
            onClick={() => handleChipClick(chip.command)}
            disabled={isLoading && !insightCounts}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E0E0E0',
              borderRadius: '8px',
              padding: '8px 14px',
              fontSize: '0.875rem',
              color: '#333333',
              cursor: 'pointer',
              boxShadow: 'none',
              transition: 'background-color 0.15s ease-in-out, border-color 0.15s ease-in-out',
              textAlign: 'left',
            }}
            onMouseOver={(e) => { 
              e.currentTarget.style.backgroundColor = '#F9F9F9';
              e.currentTarget.style.borderColor = '#CACACA';
            }}
            onMouseOut={(e) => { 
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.borderColor = '#E0E0E0';
            }}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}; 