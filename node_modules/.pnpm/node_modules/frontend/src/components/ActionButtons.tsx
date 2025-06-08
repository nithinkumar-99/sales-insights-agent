import React from 'react';
import { Button } from '@/components/ui/button';
import { Mail, AlertCircle, FileText } from 'lucide-react';

interface ActionButtonsProps {
  onActionClick: (actionText: string) => void;
  disabled?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onActionClick, disabled = false }) => {
  const actions = [
    { 
      icon: Mail, 
      text: "Show new leads",
      query: "Show me new leads that need my attention."
    },
    { 
      icon: AlertCircle, 
      text: "Any urgent emails?",
      query: "Are there any urgent emails I need to follow up on?"
    },
    { 
      icon: FileText, 
      text: "Summarize today's top actions",
      query: "Summarize today's top action items and priorities."
    }
  ];

  return (
    <div className="flex flex-wrap gap-3 justify-center mt-8">
      {actions.map((action, index) => (
        <Button
          key={index}
          variant="outline"
          disabled={disabled}
          onClick={() => onActionClick(action.query)}
          className="flex items-center space-x-2 px-4 py-2 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <action.icon className="h-4 w-4 text-gray-600" />
          <span className="text-gray-700 text-sm">{action.text}</span>
        </Button>
      ))}
    </div>
  );
};
