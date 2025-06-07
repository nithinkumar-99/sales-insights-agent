
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, ArrowUp, Sparkles } from 'lucide-react';
import { ActionButtons } from './ActionButtons';
import { MessageBubble } from './MessageBubble';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
}

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isInitial, setIsInitial] = useState(true);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setIsInitial(false);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "Hello! How can I help you manage your email leads and sales pipeline today?",
        isUser: false
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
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
              
              <ActionButtons />
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
              />
            ))}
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
                  onClick={handleSend}
                  className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg w-8 h-8 p-0 flex items-center justify-center"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
