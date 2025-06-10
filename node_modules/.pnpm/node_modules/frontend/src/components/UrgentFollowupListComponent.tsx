import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, User, Clock, TrendingUp } from 'lucide-react';
import type { UrgentFollowup } from '@/lib/api';

interface UrgentFollowupListComponentProps {
  urgentFollowups: UrgentFollowup[];
}

export const UrgentFollowupListComponent: React.FC<UrgentFollowupListComponentProps> = ({ urgentFollowups }) => {
  if (!urgentFollowups || urgentFollowups.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <div className="text-gray-500">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No urgent follow-ups found.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getUrgencyColor = (score?: number) => {
    if (!score) return 'bg-gray-100 text-gray-800 border-gray-200';
    
    if (score >= 8) return 'bg-red-100 text-red-800 border-red-200';
    if (score >= 6) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (score >= 4) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <h3 className="text-lg font-semibold text-gray-800">Urgent Follow-ups ({urgentFollowups.length})</h3>
      </div>
      
      <div className="grid gap-4">
        {urgentFollowups.map((followup) => (
          <Card key={followup.id} className="hover:shadow-md transition-shadow border-l-4 border-l-red-400">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {followup.content.reason_for_urgency && (
                    <p className="font-medium text-gray-900 mb-2">
                      {followup.content.reason_for_urgency}
                    </p>
                  )}
                  
                  {followup.content.follow_up_action && (
                    <p className="text-sm text-gray-700 mb-3">
                      <strong>Action needed:</strong> {followup.content.follow_up_action}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                    {followup.content.contact_name && (
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{followup.content.contact_name}</span>
                      </div>
                    )}
                    
                    {followup.content.deadline && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Deadline: {followup.content.deadline}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  {followup.content.urgency_score && (
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-4 w-4 text-red-500" />
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getUrgencyColor(followup.content.urgency_score)}`}
                      >
                        Urgency: {followup.content.urgency_score}/10
                      </Badge>
                    </div>
                  )}
                  
                  <span className="text-xs text-gray-500">
                    {new Date(followup.created_at).toLocaleDateString()}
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