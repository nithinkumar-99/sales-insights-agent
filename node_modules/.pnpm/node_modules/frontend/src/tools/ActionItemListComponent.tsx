import React from 'react';
import { ClipboardDocumentListIcon, EnvelopeIcon, ClockIcon } from '@heroicons/react/24/outline';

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

interface ActionItemListComponentProps {
  actionItems: ActionItem[];
  onViewEmail: (emailId: string) => void;
}

export const ActionItemListComponent: React.FC<ActionItemListComponentProps> = ({ 
  actionItems, 
  onViewEmail 
}) => {
  if (actionItems.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>No action items found</p>
      </div>
    );
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Action Items ({actionItems.length})
      </h3>
      {actionItems.map((item) => (
        <div
          key={item.id}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <ClipboardDocumentListIcon className="w-5 h-5 text-orange-600" />
                <h4 className="font-medium text-gray-900">
                  {item.content.task || 'Action Required'}
                </h4>
                {item.content.priority && (
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(item.content.priority)}`}>
                    {item.content.priority.toUpperCase()}
                  </span>
                )}
              </div>
              
              <div className="space-y-1 text-sm text-gray-600">
                {item.content.description && (
                  <p><span className="font-medium">Description:</span> {item.content.description}</p>
                )}
                {item.content.assignee && (
                  <p><span className="font-medium">Assignee:</span> {item.content.assignee}</p>
                )}
                {item.content.due_date && (
                  <div className="flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    <span className="font-medium">Due:</span> {new Date(item.content.due_date).toLocaleDateString()}
                  </div>
                )}
              </div>
              
              <p className="text-xs text-gray-400 mt-2">
                Created {new Date(item.created_at).toLocaleDateString()} at{' '}
                {new Date(item.created_at).toLocaleTimeString()}
              </p>
            </div>
            
            <button
              onClick={() => onViewEmail(item.email_id)}
              className="flex items-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              <EnvelopeIcon className="w-4 h-4" />
              View Email
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}; 