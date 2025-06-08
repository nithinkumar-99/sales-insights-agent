
import React, { useState } from 'react';
import { ChevronLeft, Plus, MessageSquare, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
  const chats = [
    "Email Lead Prioritization",
    "Q4 Pipeline Review Strategy", 
    "Client Follow-up Automation",
    "Competitive Analysis Brief",
    "Proposal Template Generator"
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-20 z-40 md:hidden"
          onClick={onToggle}
        />
      )}
      
      <div className={`
        fixed left-0 top-0 h-full bg-gray-50 border-r border-gray-200 z-50 transition-all duration-300 ease-in-out
        ${isCollapsed ? '-translate-x-full' : 'translate-x-0'}
        w-64 md:relative md:translate-x-0
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h1 className="text-lg font-medium text-gray-900">SalesAI</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="p-1 hover:bg-gray-200 rounded-md"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <Button className="w-full justify-start bg-orange-500 hover:bg-orange-600 text-white rounded-lg">
              <Plus className="h-4 w-4 mr-2" />
              New chat
            </Button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-4">
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-600 hover:bg-gray-200 rounded-lg mb-2"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Chats
              </Button>
            </div>

            <div className="px-4 mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">Recents</h3>
              <div className="space-y-1">
                {chats.map((chat, index) => (
                  <div key={index} className="group flex items-center">
                    <Button
                      variant="ghost"
                      className="flex-1 justify-start text-left text-gray-700 hover:bg-gray-200 rounded-lg p-2 h-auto"
                    >
                      <span className="truncate text-sm">{chat}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded-md"
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                S
              </div>
              <span className="text-sm text-gray-700">Sales Agent</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
