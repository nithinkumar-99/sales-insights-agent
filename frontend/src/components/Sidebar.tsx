import React, { useState } from 'react';
import { ChevronLeft, Plus, MessageSquare, MoreHorizontal, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useConversations } from '@/hooks/useConversations';
import { formatDistanceToNow } from 'date-fns';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onConversationSelect?: (conversationId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle, onConversationSelect }) => {
  const { 
    conversations, 
    loading, 
    error, 
    createConversation, 
    deleteConversation, 
    updateConversation,
    currentConversation 
  } = useConversations();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleNewChat = async () => {
    const title = `New Chat ${new Date().toLocaleTimeString()}`;
    const newConversation = await createConversation(title);
    if (newConversation && onConversationSelect) {
      onConversationSelect(newConversation.id);
    }
  };

  const handleDeleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this conversation?')) {
      await deleteConversation(conversationId);
    }
  };

  const handleEditStart = (conversation: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conversation.id);
    setEditTitle(conversation.title);
  };

  const handleEditSave = async (conversationId: string) => {
    if (editTitle.trim()) {
      await updateConversation(conversationId, { title: editTitle.trim() });
    }
    setEditingId(null);
    setEditTitle('');
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const handleConversationClick = (conversationId: string) => {
    if (onConversationSelect) {
      onConversationSelect(conversationId);
    }
  };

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
        ${isCollapsed ? '-translate-x-full md:-translate-x-full' : 'translate-x-0'}
        w-64 md:relative md:translate-x-0
        ${isCollapsed ? 'md:w-0 md:overflow-hidden' : 'md:w-64'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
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
          <div className="p-4 bg-white border-b border-gray-200">
            <Button 
              onClick={handleNewChat}
              disabled={loading}
              className="w-full justify-start bg-orange-500 hover:bg-orange-600 text-white rounded-lg"
            >
              <Plus className="h-4 w-4 mr-2" />
              New chat
            </Button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-white border-b border-gray-200">
              <div className="flex items-center text-gray-600">
                <MessageSquare className="h-4 w-4 mr-2" />
                <span className="text-sm font-medium">Recent Conversations</span>
              </div>
            </div>

            {/* Scrollable conversation list */}
            <div className="flex-1 overflow-hidden px-4 py-2">
              {loading && conversations.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-4">
                  Loading conversations...
                </div>
              )}
              
              {error && (
                <div className="text-center text-red-500 text-sm py-4">
                  Error: {error}
                </div>
              )}
              
              {!loading && conversations.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-4">
                  No conversations yet.<br />
                  Start a new chat!
                </div>
              )}

              <div className="h-full overflow-y-auto scrollbar-hide">
              <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <div key={conversation.id} className="group flex items-center gap-1">
                      <div 
                        className={`flex-1 min-w-0 cursor-pointer rounded-lg p-2 hover:bg-gray-200 transition-colors ${
                          currentConversation?.id === conversation.id ? 'bg-gray-200' : ''
                        }`}
                        onClick={() => handleConversationClick(conversation.id)}
                      >
                        {editingId === conversation.id ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={() => handleEditSave(conversation.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleEditSave(conversation.id);
                              } else if (e.key === 'Escape') {
                                handleEditCancel();
                              }
                            }}
                            className="w-full text-sm bg-white border border-gray-300 rounded px-2 py-1"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <div>
                            <div className="text-sm text-gray-700 font-medium truncate">
                              {conversation.title}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(new Date(conversation.lastMessageAt), { addSuffix: true })}
                              {conversation.messageCount && conversation.messageCount > 0 && (
                                <span className="ml-2">• {conversation.messageCount} messages</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Action buttons */}
                      <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity flex-shrink-0">
                    <Button
                      variant="ghost"
                          size="sm"
                          onClick={(e) => handleEditStart(conversation, e)}
                          className="p-1 hover:bg-gray-300 rounded-md"
                    >
                          <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                          onClick={(e) => handleDeleteConversation(conversation.id, e)}
                          className="p-1 hover:bg-red-200 rounded-md text-red-600"
                    >
                          <Trash2 className="h-3 w-3" />
                    </Button>
                      </div>
                  </div>
                ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                S
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-gray-700 font-medium truncate">Sales Agent</div>
                <div className="text-xs text-gray-500">AI Assistant</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
