import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sidebar } from '@/components/Sidebar';
import { ChatInterface } from '@/components/ChatInterface';
import { useConversations } from '@/hooks/useConversations';

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { fetchConversation, currentConversation } = useConversations();

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleConversationSelect = async (conversationId: string) => {
    await fetchConversation(conversationId);
    // On mobile, close sidebar after selecting conversation
    if (window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
  };

  return (
    <div className="h-screen w-full bg-gray-50 flex overflow-hidden">
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={toggleSidebar}
        onConversationSelect={handleConversationSelect}
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar with menu button when sidebar is collapsed */}
        <div className="flex items-center p-2 border-b border-gray-200 bg-white flex-shrink-0">
        {sidebarCollapsed && (
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-md md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <div className="ml-2">
            <h2 className="text-lg font-medium text-gray-900 truncate">
              {currentConversation?.title || 'New Chat'}
            </h2>
          </div>
        </div>
        <div className="flex-1 bg-white overflow-hidden">
          <ChatInterface currentConversation={currentConversation} />
      </div>
      </main>
    </div>
  );
};

export default Index;
