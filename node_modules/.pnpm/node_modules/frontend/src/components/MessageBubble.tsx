
import React from 'react';

interface MessageBubbleProps {
  message: string;
  isUser: boolean;
  showAvatar?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isUser, 
  showAvatar = true 
}) => {
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3 max-w-3xl`}>
        {showAvatar && (
          <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              isUser 
                ? 'bg-gray-700 text-white' 
                : 'bg-orange-500 text-white'
            }`}>
              {isUser ? 'S' : 'AI'}
            </div>
          </div>
        )}
        <div className={`rounded-lg px-4 py-3 ${
          isUser 
            ? 'bg-gray-100 text-gray-900' 
            : 'bg-white border border-gray-200 text-gray-900'
        }`}>
          <p className="text-sm leading-relaxed">{message}</p>
        </div>
      </div>
    </div>
  );
};
