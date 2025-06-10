import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Building, Star, ArrowRight } from 'lucide-react';
import type { Lead } from '@/lib/api';

interface LeadListComponentProps {
  leads: Lead[];
}

export const LeadListComponent: React.FC<LeadListComponentProps> = ({ leads }) => {
  if (!leads || leads.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6 text-center">
          <div className="text-gray-500">
            <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No new leads found.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <User className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-800">New Leads ({leads.length})</h3>
      </div>
      
      <div className="grid gap-4">
        {leads.map((lead) => (
          <Card key={lead.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {lead.content.contact_name && (
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          {lead.content.contact_name}
                        </span>
                      </div>
                    )}
                    {lead.content.company_name && (
                      <div className="flex items-center gap-1">
                        <Building className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600">
                          {lead.content.company_name}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {lead.content.contact_info && (
                    <p className="text-sm text-gray-600 mb-2">
                      {lead.content.contact_info}
                    </p>
                  )}
                  
                  {lead.content.next_steps && (
                    <div className="flex items-start gap-2 mt-3">
                      <ArrowRight className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">
                        {lead.content.next_steps}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  {lead.content.lead_score && (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <Badge variant="secondary" className="text-xs">
                        Score: {lead.content.lead_score}
                      </Badge>
                    </div>
                  )}
                  
                  <span className="text-xs text-gray-500">
                    {new Date(lead.created_at).toLocaleDateString()}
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