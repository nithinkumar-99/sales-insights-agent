import React from 'react';
import { ExclamationTriangleIcon, EnvelopeIcon, FireIcon } from '@heroicons/react/24/outline';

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

interface UrgentFollowupListComponentProps {
  urgentFollowups: UrgentFollowup[];
  onViewEmail: (emailId: string) => void;
}

export const UrgentFollowupListComponent: React.FC<UrgentFollowupListComponentProps> = ({ 
  urgentFollowups, 
  onViewEmail 
}) => {
  if (urgentFollowups.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <ExclamationTriangleIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>No urgent follow-ups found</p>
      </div>
    );
  }

  const getUrgencyColor = (score?: number) => {
    if (!score) return 'text-gray-600 bg-gray-50 border-gray-200';
    if (score >= 8) return 'text-red-600 bg-red-50 border-red-200';
    if (score >= 6) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (score >= 4) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-blue-600 bg-blue-50 border-blue-200';
  };

  const getUrgencyLabel = (score?: number) => {
    if (!score) return 'UNKNOWN';
    if (score >= 8) return 'CRITICAL';
    if (score >= 6) return 'HIGH';
    if (score >= 4) return 'MEDIUM';
    return 'LOW';
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Urgent Follow-ups ({urgentFollowups.length})
      </h3>
      {urgentFollowups.map((followup) => (
        <div
          key={followup.id}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                <h4 className="font-medium text-gray-900">
                  {followup.content.contact_name || 'Urgent Follow-up Required'}
                </h4>
                {followup.content.urgency_score && (
                  <div className="flex items-center gap-1">
                    <FireIcon className="w-4 h-4 text-red-500" />
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getUrgencyColor(followup.content.urgency_score)}`}>
                      {getUrgencyLabel(followup.content.urgency_score)} ({followup.content.urgency_score}/10)
                    </span>
                  </div>
                )}
              </div>
              
              <div className="space-y-1 text-sm text-gray-600">
                {followup.content.reason_for_urgency && (
                  <p><span className="font-medium">Reason:</span> {followup.content.reason_for_urgency}</p>
                )}
                {followup.content.follow_up_action && (
                  <p><span className="font-medium">Action:</span> {followup.content.follow_up_action}</p>
                )}
                {followup.content.deadline && (
                  <p className="text-red-600">
                    <span className="font-medium">Deadline:</span> {new Date(followup.content.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>
              
              <p className="text-xs text-gray-400 mt-2">
                Flagged {new Date(followup.created_at).toLocaleDateString()} at{' '}
                {new Date(followup.created_at).toLocaleTimeString()}
              </p>
            </div>
            
            <button
              onClick={() => onViewEmail(followup.email_id)}
              className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-md transition-colors"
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