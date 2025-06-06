import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SuggestionChips } from './components/SuggestionChips';
import { LeadListComponent } from './tools/LeadListComponent';
import { ActionItemListComponent } from './tools/ActionItemListComponent';
import { UrgentFollowupListComponent } from './tools/UrgentFollowupListComponent';

const queryClient = new QueryClient();
const MOCK_USER_ID = '123e4567-e89b-12d3-a456-426614174000';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Message interface
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolCalls?: ToolCall[];
}

interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

// ChatInterface component
function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputValue('');
    setIsLoading(true);

    console.log('Chat Adapter "run" called with messages:', updatedMessages);

    // Convert our Message format to GeminiContent format for the backend
    const fullHistory = updatedMessages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    console.log(`Sending full history to backend. Last message role: ${updatedMessages[updatedMessages.length-1].role}`);

    try {
      // Make fetch call to backend with full history
      const response = await fetch(`${API_BASE_URL}/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: MOCK_USER_ID,
          fullHistory: fullHistory // Send the complete conversation history
        }),
      });

      if (!response.ok) {
        console.error('Backend error in chatAdapter:', response.status, await response.text());
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `Backend Error: ${response.status} - Unable to process your request. Please try again.`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
        setIsLoading(false);
        return;
      }

      const backendResponse = await response.json();
      console.log('Backend response received in chatAdapter:', backendResponse);

      // Convert backend response to our Message format
      let assistantContent = '';
      let toolCalls: ToolCall[] | undefined;

      if (backendResponse.content && Array.isArray(backendResponse.content)) {
        // Handle content array format
        const textContent = backendResponse.content.find((item: any) => item.type === 'text');
        if (textContent) {
          assistantContent = typeof textContent.text === 'string' 
            ? textContent.text 
            : textContent.text?.value || 'No response content';
        }
      } else if (typeof backendResponse.content === 'string') {
        assistantContent = backendResponse.content;
      } else if (backendResponse.tool_calls) {
        // Handle tool calls properly
        toolCalls = backendResponse.tool_calls;
        assistantContent = 'Here are your results:';
      } else {
        assistantContent = 'Received response from backend';
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
        toolCalls: toolCalls,
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);

    } catch (error: any) {
      console.error('Network error in chatAdapter:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Network Error: ${error.message}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Tool rendering component
  const renderToolCall = (toolCall: ToolCall) => {
    try {
      const args = JSON.parse(toolCall.function.arguments);
      
      switch (toolCall.function.name) {
        case 'display_lead_list':
          return (
            <div key={toolCall.id} style={{ marginTop: '12px' }}>
              <LeadListComponent 
                leads={args.leads || []} 
                onViewEmail={(emailId) => console.log('View email:', emailId)} 
              />
            </div>
          );
        case 'display_action_item_list':
          return (
            <div key={toolCall.id} style={{ marginTop: '12px' }}>
              <ActionItemListComponent 
                actionItems={args.actionItems || []} 
                onViewEmail={(emailId) => console.log('View email:', emailId)} 
              />
            </div>
          );
        case 'display_urgent_followup_list':
          return (
            <div key={toolCall.id} style={{ marginTop: '12px' }}>
              <UrgentFollowupListComponent 
                urgentFollowups={args.urgentFollowups || []} 
                onViewEmail={(emailId) => console.log('View email:', emailId)} 
              />
            </div>
          );
        default:
          return (
            <div key={toolCall.id} style={{ 
              marginTop: '12px', 
              padding: '12px', 
              background: '#F3F4F6', 
              borderRadius: '8px',
              fontSize: '0.9rem',
              color: '#6B7280'
            }}>
              Unknown tool: {toolCall.function.name}
            </div>
          );
      }
    } catch (error) {
      return (
        <div key={toolCall.id} style={{ 
          marginTop: '12px', 
          padding: '12px', 
          background: '#FEF2F2', 
          borderRadius: '8px',
          fontSize: '0.9rem',
          color: '#DC2626'
        }}>
          Error rendering tool: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      );
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>
      {/* Chat Header */}
      <header style={{
        background: '#FFFFFF',
        color: '#202123',
        padding: '16px 24px',
        textAlign: 'left',
        borderBottom: '1px solid #E0E0E0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '1rem',
        fontWeight: '500',
        position: 'relative'
      }}>
        <span style={{
          fontSize: '1.0rem',
          fontWeight: '500',
          margin: '0'
        }}>
          Sales Insights Chat Agent
        </span>
        
        <div style={{ 
          marginLeft: 'auto', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px' 
        }}>
          {/* Placeholder for model selector dropdown */}
          <button style={{ 
            background: 'none', 
            border: '1px solid #DADCE0', 
            borderRadius: '6px', 
            padding: '4px 8px', 
            fontSize: '0.875rem', 
            cursor: 'pointer',
            color: '#5F6368'
          }}>
            Gemini {/* Placeholder text */}
            {/* Add a small down arrow icon/SVG here later */}
          </button>
          
          {/* Placeholder for Share button icon */}
          <button style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer', 
            padding: '5px',
            color: '#5F6368'
          }}>
            {/* SVG for Share icon - upload arrow */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
              <polyline points="16 6 12 2 8 6"></polyline>
              <line x1="12" y1="2" x2="12" y2="15"></line>
            </svg>
          </button>
        </div>
      </header>

             {/* Messages Area */}
       <div style={{
         flexGrow: 1,
         overflowY: 'auto',
         padding: '24px',
         background: '#FFFFFF',
         scrollBehavior: 'smooth'
       }}>
        {messages.length === 0 && (
          <div style={{
            textAlign: 'center',
            color: '#6B7280',
            marginTop: '50px',
          }}>
            <p>Welcome! Start a conversation by typing a message below.</p>
          </div>
        )}
        
                 {messages.map((message) => (
           <div
             key={message.id}
             style={{
               display: 'flex',
               justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
               marginBottom: '16px',
               width: '100%',
               alignItems: 'flex-start'
             }}
           >
             {/* Optional: Avatar for assistant messages */}
             {message.role === 'assistant' && (
               <div style={{
                 width: '32px',
                 height: '32px',
                 borderRadius: '50%',
                 background: '#75AC9D',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 color: 'white',
                 fontSize: '0.75rem',
                 fontWeight: 'bold',
                 marginRight: '10px',
                 flexShrink: 0
               }}>
                 A
               </div>
             )}
             
             <div
               style={{
                 maxWidth: message.toolCalls ? '90%' : '75%',
                 padding: '12px 16px',
                 borderRadius: message.role === 'user' ? '20px 20px 5px 20px' : '20px 20px 20px 5px',
                 background: message.role === 'user' ? '#0A84FF' : '#E9E9EB',
                 color: message.role === 'user' ? 'white' : '#1C1C1E',
                 boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                 wordWrap: 'break-word',
                 lineHeight: '1.5'
               }}
             >
               <span style={{ whiteSpace: 'pre-wrap' }}>
                 {message.content}
               </span>
               
               {/* Render tool calls if present */}
               {message.toolCalls && message.toolCalls.map(toolCall => renderToolCall(toolCall))}
             </div>
           </div>
         ))}

                 {isLoading && (
           <div style={{
             display: 'flex',
             justifyContent: 'flex-start',
             marginBottom: '16px',
             width: '100%',
             alignItems: 'flex-start'
           }}>
             {/* Avatar for assistant loading message */}
             <div style={{
               width: '32px',
               height: '32px',
               borderRadius: '50%',
               background: '#75AC9D',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center',
               color: 'white',
               fontSize: '0.75rem',
               fontWeight: 'bold',
               marginRight: '10px',
               flexShrink: 0
             }}>
               A
             </div>
             
             <div style={{
               maxWidth: '75%',
               padding: '12px 16px',
               borderRadius: '20px 20px 20px 5px',
               background: '#E9E9EB',
               color: '#1C1C1E',
               boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
               wordWrap: 'break-word',
               lineHeight: '1.5'
             }}>
               <span style={{ whiteSpace: 'pre-wrap' }}>
                 Typing...
               </span>
             </div>
           </div>
                  )}
       </div>

       {/* Suggestion Chips */}
       <SuggestionChips 
         userId={MOCK_USER_ID} 
         onChipClick={(command) => {
           setInputValue(command);
           // Auto-send the command for better UX
           setTimeout(() => {
             const event = new Event('submit', { bubbles: true, cancelable: true });
             document.querySelector('form')?.dispatchEvent(event);
           }, 100);
         }} 
       />

              {/* Input Area */}
       <form 
         onSubmit={(e) => {
           e.preventDefault();
           handleSendMessage();
         }}
         style={{
           display: 'flex',
           alignItems: 'center',
           padding: '12px 24px',
           borderTop: '1px solid #E0E0E0',
           background: '#FFFFFF',
           gap: '10px'
         }}
       >
         <input
           type="text"
           value={inputValue}
           onChange={(e) => setInputValue(e.target.value)}
           onKeyPress={handleKeyPress}
           placeholder="Write a message..."
           style={{
             flexGrow: 1,
             padding: '10px 16px',
             border: '1px solid #D1D5DB',
             borderRadius: '10px',
             fontSize: '1rem',
             outline: 'none',
             boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)',
           }}
           onFocus={(e) => e.target.style.borderColor = '#A0A0A0'}
           onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
         />
         <button
           type="submit"
           disabled={!inputValue.trim() || isLoading}
           style={{
             background: '#0A84FF',
             color: 'white',
             border: 'none',
             borderRadius: '10px',
             padding: '10px',
             display: 'flex',
             alignItems: 'center',
             justifyContent: 'center',
             cursor: 'pointer',
             fontSize: '1rem',
             transition: 'background-color 0.2s ease',
             opacity: (!inputValue.trim() || isLoading) ? 0.5 : 1,
           }}
           onMouseOver={(e) => {
             if (!e.currentTarget.disabled) {
               e.currentTarget.style.backgroundColor = '#0066CC';
             }
           }}
           onMouseOut={(e) => {
             if (!e.currentTarget.disabled) {
               e.currentTarget.style.backgroundColor = '#0A84FF';
             }
           }}
         >
           {/* Paper Plane Send Icon */}
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
             <line x1="22" y1="2" x2="11" y2="13"></line>
             <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
           </svg>
         </button>
       </form>
    </div>
  );
}

// Main App component
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Main App Container */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        height: '100vh',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        background: '#F7F8FA'
      }}>
        
        {/* Sidebar */}
        <div style={{
          width: '260px',
          background: '#ECEFF1',
          borderRight: '1px solid #D1D5DB',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          
          {/* New Thread Button */}
          <button
            style={{
              width: '100%',
              padding: '10px 12px',
              background: '#FFFFFF',
              border: '1px solid #CFD8DC',
              borderRadius: '8px',
              textAlign: 'left',
              fontSize: '0.9rem',
              color: '#374151',
              cursor: 'pointer',
            }}
            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#F9FAFB'; }}
            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
          >
            + New Thread
          </button>

          {/* Thread List Placeholder */}
          <div style={{
            flexGrow: 1,
            overflowY: 'auto'
          }}>
            <p style={{
              color: '#6B7280',
              fontSize: '0.8rem',
              margin: 0,
              padding: '8px 0'
            }}>
              Past conversations will appear here.
            </p>
          </div>
        </div>

        {/* Main Chat Content Area Wrapper */}
        <div style={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          background: '#FFFFFF',
          maxHeight: '100vh'
        }}>
          <ChatInterface />
        </div>
      </div>
    </QueryClientProvider>
  );
}