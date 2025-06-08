import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, ArrowUp, Sparkles, Loader2 } from 'lucide-react';
import { ActionButtons } from './ActionButtons';
import { MessageBubble } from './MessageBubble';
import { LeadListComponent } from './LeadListComponent';
import { ActionItemListComponent } from './ActionItemListComponent';
import { UrgentFollowupListComponent } from './UrgentFollowupListComponent';
import { apiClient, type GeminiContent, type ChatMessageResponse } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  displayInstruction?: ChatMessageResponse['display_instruction'];
}

// Generate a unique user ID (in a real app, this would come from authentication)
const USER_ID = 'user-' + Math.random().toString(36).substr(2, 9);

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isInitial, setIsInitial] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<GeminiContent[]>([]);
  const { toast } = useToast();

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || inputValue.trim();
    if (!textToSend) return;

    setIsLoading(true);
    
    const newMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      isUser: true
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsInitial(false);

    // Update conversation history
    const newHistory: GeminiContent[] = [
      ...conversationHistory,
      {
        role: 'user',
        parts: [{ text: textToSend }]
      }
    ];

    try {
      const response = await apiClient.sendChatMessage({
        userId: USER_ID,
        fullHistory: newHistory
      });

      // Extract text from response content
      const responseText = response.content
        .map(part => part.text)
        .filter(Boolean)
        .join(' ') || 'I received your message but couldn\'t generate a response.';

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        isUser: false,
        displayInstruction: response.display_instruction
      };

      setMessages(prev => [...prev, aiResponse]);

      // Update conversation history with the full response
      const updatedHistory: GeminiContent[] = [
        ...newHistory,
        {
          role: 'model',
          parts: response.content
        }
      ];
      setConversationHistory(updatedHistory);

    } catch (error) {
      console.error('Failed to send message:', error);
      
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I\'m having trouble connecting to the server. Please check that the backend is running and try again.',
        isUser: false
      };
      
      setMessages(prev => [...prev, errorResponse]);
      
      toast({
        title: "Connection Error",
        description: "Failed to connect to the backend. Please ensure the API server is running on port 3001.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleActionClick = (actionText: string) => {
    handleSend(actionText);
  };

  const renderDisplayComponent = (displayInstruction: Message['displayInstruction']) => {
    if (!displayInstruction) return null;

    switch (displayInstruction.component_name) {
      case 'LeadListComponent':
        return <LeadListComponent leads={displayInstruction.data} />;
      case 'ActionItemListComponent':
        return <ActionItemListComponent actionItems={displayInstruction.data} />;
      case 'UrgentFollowupListComponent':
        return <UrgentFollowupListComponent urgentFollowups={displayInstruction.data} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        {isInitial ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-6">
                <Sparkles className="h-8 w-8 text-orange-500 mr-3" />
                <h1 className="text-4xl font-normal text-gray-800">
                  How's it going, Sales Pro?
                </h1>
              </div>
            </div>
            
            <div className="w-full max-w-2xl">
              <div className="relative mb-6">
                <Input
                  placeholder="How can I help you manage leads today?"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="w-full px-4 py-4 text-base border border-gray-200 rounded-xl focus:border-orange-500 focus:ring-1 focus:ring-orange-500 pr-12"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                  <Button size="sm" variant="ghost" className="p-1 hover:bg-gray-100 rounded">
                    <Plus className="h-4 w-4 text-gray-500" />
                  </Button>
                  <Button size="sm" variant="ghost" className="p-1 hover:bg-gray-100 rounded">
                    <Sparkles className="h-4 w-4 text-gray-500" />
                  </Button>
                </div>
              </div>
              
              <ActionButtons onActionClick={handleActionClick} disabled={isLoading} />
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8">
            {messages.map((message) => (
              <div key={message.id}>
                <MessageBubble
                  message={message.text}
                  isUser={message.isUser}
                />
                {!message.isUser && message.displayInstruction && (
                  <div className="mt-4 mb-6">
                    {renderDisplayComponent(message.displayInstruction)}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                <span className="ml-2 text-gray-600">Thinking...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {!isInitial && (
        <div className="border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <Input
                placeholder="Reply to SalesAI..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="w-full px-4 py-3 text-base border border-gray-200 rounded-xl focus:border-orange-500 focus:ring-1 focus:ring-orange-500 pr-16"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                <Button size="sm" variant="ghost" className="p-1 hover:bg-gray-100 rounded">
                  <Plus className="h-4 w-4 text-gray-500" />
                </Button>
                <Button size="sm" variant="ghost" className="p-1 hover:bg-gray-100 rounded">
                  <Sparkles className="h-4 w-4 text-gray-500" />
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => handleSend()}
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg w-8 h-8 p-0 flex items-center justify-center disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
