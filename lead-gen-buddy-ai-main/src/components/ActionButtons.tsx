
import React from 'react';
import { Button } from '@/components/ui/button';
import { Mail, AlertCircle, FileText } from 'lucide-react';

export const ActionButtons: React.FC = () => {
  const actions = [
    { icon: Mail, text: "Show new leads" },
    { icon: AlertCircle, text: "Any urgent emails?" },
    { icon: FileText, text: "Summarize today's top actions" }
  ];

  return (
    <div className="flex flex-wrap gap-3 justify-center mt-8">
      {actions.map((action, index) => (
        <Button
          key={index}
          variant="outline"
          className="flex items-center space-x-2 px-4 py-2 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 rounded-lg transition-all duration-200"
        >
          <action.icon className="h-4 w-4 text-gray-600" />
          <span className="text-gray-700 text-sm">{action.text}</span>
        </Button>
      ))}
    </div>
  );
};
