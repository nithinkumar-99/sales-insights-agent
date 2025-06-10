import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, Clock, User, Calendar } from 'lucide-react';
import type { ActionItem } from '@/lib/api';

interface ActionItemListComponentProps {
  actionItems: ActionItem[];
}

export const ActionItemListComponent: React.FC<ActionItemListComponentProps> = ({ actionItems }) => {
  if (!actionItems || actionItems.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <div className="text-gray-500">
            <CheckSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No action items found.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <CheckSquare className="h-5 w-5 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-800">Action Items ({actionItems.length})</h3>
      </div>
      
      <div className="grid gap-4">
        {actionItems.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {item.content.task_description && (
                    <p className="font-medium text-gray-900 mb-2">
                      {item.content.task_description}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                    {item.content.contact_name && (
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{item.content.contact_name}</span>
                      </div>
                    )}
                    
                    {item.content.due_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(item.content.due_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    
                    {item.content.estimated_time && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{item.content.estimated_time}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  {item.content.priority_level && (
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getPriorityColor(item.content.priority_level)}`}
                    >
                      {item.content.priority_level}
                    </Badge>
                  )}
                  
                  <span className="text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}; 