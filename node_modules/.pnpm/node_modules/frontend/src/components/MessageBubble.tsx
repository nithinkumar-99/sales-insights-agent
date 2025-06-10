import React from 'react';
import { Loader2 } from 'lucide-react';

interface MessageBubbleProps {
  message: string;
  isUser: boolean;
  isLoading?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isUser, 
  isLoading = false 
}) => {
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex items-start max-w-3xl ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row space-x-3'}`}>
          <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              isUser 
              ? 'bg-gray-600 text-white' 
                : 'bg-orange-500 text-white'
            }`}>
              {isUser ? 'S' : 'AI'}
            </div>
          </div>
        <div className={`rounded-lg px-4 py-3 ${
          isUser 
            ? 'bg-gray-100 text-gray-900' 
            : 'bg-white border border-gray-200 text-gray-900'
        }`}>
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Thinking...</span>
            </div>
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
          )}
        </div>
      </div>
    </div>
  );
};
