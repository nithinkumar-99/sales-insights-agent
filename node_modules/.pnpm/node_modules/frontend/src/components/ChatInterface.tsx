import React, { useState, useEffect, useRef } from 'react';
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
import { useConversations, type ConversationWithMessages } from '@/hooks/useConversations';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  displayInstruction?: ChatMessageResponse['display_instruction'];
}

interface ChatInterfaceProps {
  currentConversation?: ConversationWithMessages | null;
}

// TODO: Replace with actual authenticated user ID
const USER_ID = '0fd1c464-815f-40c4-ace8-bd8a69c242d2';

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ currentConversation }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isInitial, setIsInitial] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<GeminiContent[]>([]);
  const { toast } = useToast();
  const { addMessage, updateConversation } = useConversations();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom function
  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    if (!isInitial) {
      setTimeout(scrollToBottom, 100);
    }
  }, [messages]);

  // Load conversation messages when currentConversation changes
  useEffect(() => {
    if (currentConversation) {
      const conversationMessages: Message[] = currentConversation.messages.map(msg => ({
        id: msg.id,
        text: msg.content,
        isUser: msg.role === 'user',
      }));
      
      setMessages(conversationMessages);
      setIsInitial(conversationMessages.length === 0);
      
      // Build conversation history for API
      const history: GeminiContent[] = currentConversation.messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }));
      setConversationHistory(history);
    } else {
      setMessages([]);
      setIsInitial(true);
      setConversationHistory([]);
    }
      }, [currentConversation]);

  // Auto-generate conversation title after 2 exchanges (4 messages total)
  const generateConversationTitle = async (conversationId: string, messages: Message[]) => {
    if (messages.length !== 4) return; // Only generate after 2 user messages and 2 AI responses
    
    try {
      // Get the first few messages for context
      const contextMessages = messages.slice(0, 4);
      const conversationContext = contextMessages
        .map(msg => `${msg.isUser ? 'User' : 'Assistant'}: ${msg.text}`)
        .join('\n');

      const titlePrompt = `Based on this conversation, generate a concise title (3-7 words maximum) that captures the main topic. Do not use quotes or special formatting, just return the title:

${conversationContext}

Title:`;

      const response = await apiClient.sendChatMessage({
        userId: USER_ID,
        fullHistory: [
          {
            role: 'user',
            parts: [{ text: titlePrompt }]
          }
        ]
      });

      const generatedTitle = response.content
        .map(part => part.text)
        .filter(Boolean)
        .join(' ')
        .trim()
        .replace(/^["']|["']$/g, '') // Remove quotes if present
        .substring(0, 50); // Limit length

      if (generatedTitle && generatedTitle !== 'Title:') {
        await updateConversation(conversationId, { title: generatedTitle });
      }
    } catch (error) {
      console.error('Failed to generate conversation title:', error);
      // Don't show error to user as this is a background operation
    }
  };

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

    // Add message to current conversation if one is selected
    if (currentConversation) {
      await addMessage(currentConversation.id, 'user', textToSend);
    }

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

      const updatedMessages = [...messages, newMessage, aiResponse];
      setMessages(updatedMessages);

      // Add AI response to current conversation if one is selected
      if (currentConversation) {
        await addMessage(currentConversation.id, 'assistant', responseText);
        
        // Auto-generate title after 2 exchanges (4 total messages)
        if (updatedMessages.length === 4) {
          setTimeout(() => {
            generateConversationTitle(currentConversation.id, updatedMessages);
          }, 1000); // Small delay to ensure messages are saved
        }
      }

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
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto scrollbar-modern">
        {isInitial ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-6">
                <Sparkles className="h-8 w-8 text-orange-500 mr-3" />
                <h1 className="text-4xl font-normal text-gray-800">
                  {currentConversation ? `Continue: ${currentConversation.title}` : "How's it going, Sales Pro?"}
                </h1>
              </div>
            </div>
            
            <div className="w-full max-w-2xl">
              <div className="relative mb-6">
                <Input
                  placeholder={currentConversation ? "Continue the conversation..." : "How can I help you manage leads today?"}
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
          <div className="max-w-4xl mx-auto px-4 py-8 pb-4">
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
              <MessageBubble message="" isUser={false} isLoading={true} />
            )}
          </div>
        )}
      </div>

      {!isInitial && (
        <div className="flex-shrink-0 border-t border-gray-200 p-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <Input
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="w-full px-4 py-3 text-base border border-gray-200 rounded-xl focus:border-orange-500 focus:ring-1 focus:ring-orange-500 pr-12"
              />
                <Button 
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isLoading}
                  size="sm" 
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg p-2"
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
      )}
    </div>
  );
};
