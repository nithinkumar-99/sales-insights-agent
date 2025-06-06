import React from 'react';
import { UserIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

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

interface LeadListComponentProps {
  leads: Lead[];
  onViewEmail: (emailId: string) => void;
}

export const LeadListComponent: React.FC<LeadListComponentProps> = ({ 
  leads, 
  onViewEmail 
}) => {
  if (leads.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <UserIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <p>No new leads found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        New Leads ({leads.length})
      </h3>
      {leads.map((lead) => (
        <div
          key={lead.id}
          className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <UserIcon className="w-5 h-5 text-blue-600" />
                <h4 className="font-medium text-gray-900">
                  {lead.content.name || 'Unknown Contact'}
                </h4>
              </div>
              
              <div className="space-y-1 text-sm text-gray-600">
                {lead.content.company && (
                  <p><span className="font-medium">Company:</span> {lead.content.company}</p>
                )}
                {lead.content.email && (
                  <p><span className="font-medium">Email:</span> {lead.content.email}</p>
                )}
                {lead.content.phone && (
                  <p><span className="font-medium">Phone:</span> {lead.content.phone}</p>
                )}
                {lead.content.source && (
                  <p><span className="font-medium">Source:</span> {lead.content.source}</p>
                )}
              </div>
              
              <p className="text-xs text-gray-400 mt-2">
                {new Date(lead.created_at).toLocaleDateString()} at{' '}
                {new Date(lead.created_at).toLocaleTimeString()}
              </p>
            </div>
            
            <button
              onClick={() => onViewEmail(lead.email_id)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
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