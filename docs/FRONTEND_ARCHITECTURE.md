# Sales Insights Agent - Frontend Architecture

## Overview

Modern React 18 frontend with TypeScript, featuring a Claude-style chat interface, persistent conversations, and mobile-responsive design.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** with custom scrollbar utilities
- **TanStack Query** for state management
- **Custom Hooks** for conversation management

## Project Structure

```
frontend/src/
├── components/
│   ├── ChatInterface.tsx      # Main chat component
│   ├── Sidebar.tsx           # Conversation list sidebar
│   ├── MessageBubble.tsx     # Individual message component
│   ├── ActionButtons.tsx     # Quick action buttons
│   └── ui/                   # Shared UI components
├── pages/
│   └── Index.tsx            # Main layout page
├── hooks/
│   ├── useConversations.ts  # Conversation management
│   └── use-toast.ts         # Toast notifications
├── lib/
│   └── api.ts              # API client and types
├── index.css               # Global styles and utilities
└── main.tsx               # React entry point
```

## Core Components

### 1. Index.tsx - Main Layout

Root layout managing application structure and responsive behavior:

```typescript
const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { currentConversation } = useConversations();

  return (
    <div className="h-screen w-full bg-gray-50 flex overflow-hidden">
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggle={toggleSidebar}
        onConversationSelect={handleConversationSelect}
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center p-2 border-b bg-white flex-shrink-0">
          <h2 className="text-lg font-medium text-gray-900 truncate">
            {currentConversation?.title || 'New Chat'}
          </h2>
        </div>
        <div className="flex-1 bg-white overflow-hidden">
          <ChatInterface currentConversation={currentConversation} />
        </div>
      </main>
    </div>
  );
};
```

**Features:**
- Full-screen layout with proper viewport control
- Responsive sidebar that collapses on mobile
- Auto-closes sidebar after conversation selection on mobile

### 2. ChatInterface.tsx - Chat Component

Core chat interface with modern scrolling and conversation management:

```typescript
export const ChatInterface: React.FC<ChatInterfaceProps> = ({ currentConversation }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-hidden">
        <div ref={scrollContainerRef} className="h-full overflow-y-auto scrollbar-auto-hide">
          {/* Messages */}
        </div>
      </div>
      <div className="flex-shrink-0 border-t p-4 bg-white">
        {/* Input area */}
      </div>
    </div>
  );
};
```

**Features:**
- Proper scroll containment (only messages scroll)
- Auto-scroll for new messages
- Loading states with integrated indicators
- Auto-title generation after 2 exchanges

### 3. Sidebar.tsx - Conversation Management

Sidebar for conversation navigation with CRUD operations:

```typescript
export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle, onConversationSelect }) => {
  const { conversations, updateConversation, deleteConversation } = useConversations();

  return (
    <div className={`bg-white border-r transition-all duration-300 ${
      isCollapsed ? 'w-0' : 'w-80'
    }`}>
      
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Conversations</h2>
        <Button onClick={onToggle} variant="ghost" size="sm">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto scrollbar-hide">
          {conversations.map((conversation) => (
            <ConversationCard 
              key={conversation.id}
              conversation={conversation}
              onSelect={onConversationSelect}
              onEdit={updateConversation}
              onDelete={deleteConversation}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
```

**Features:**
- Smooth collapse/expand transitions
- Inline title editing
- Delete with confirmation
- Hidden scrollbars for clean appearance
- Real-time message counts and timestamps

## Custom CSS Utilities

### Scrollbar Styles

```css
/* Hidden scrollbar (sidebar) */
.scrollbar-hide {
  -webkit-scrollbar: none;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Auto-hiding scrollbar (Claude-style) */
.scrollbar-auto-hide {
  scrollbar-color: transparent transparent;
  transition: scrollbar-color 0.3s ease;
}

.scrollbar-auto-hide:hover {
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.scrollbar-auto-hide::-webkit-scrollbar {
  width: 6px;
}

.scrollbar-auto-hide::-webkit-scrollbar-thumb {
  background-color: transparent;
  border-radius: 3px;
  transition: background-color 0.3s ease;
}

.scrollbar-auto-hide:hover::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
}
```

## State Management

### useConversations Hook

Custom hook for conversation management:

```typescript
export const useConversations = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<ConversationWithMessages | null>(null);

  const fetchConversations = async () => {
    const response = await apiClient.get('/api/conversations/');
    setConversations(response.data);
  };

  const createConversation = async (title: string) => {
    const response = await apiClient.post('/api/conversations/', { title });
    const newConversation = response.data;
    setConversations(prev => [newConversation, ...prev]);
    return newConversation;
  };

  const updateConversation = async (id: string, updates: Partial<Conversation>) => {
    const response = await apiClient.put(`/api/conversations/${id}`, updates);
    const updatedConversation = response.data;
    
    setConversations(prev => 
      prev.map(conv => conv.id === id ? updatedConversation : conv)
    );
  };

  const deleteConversation = async (id: string) => {
    await apiClient.delete(`/api/conversations/${id}`);
    setConversations(prev => prev.filter(conv => conv.id !== id));
    
    if (currentConversation?.id === id) {
      setCurrentConversation(null);
    }
  };

  return {
    conversations,
    currentConversation,
    fetchConversations,
    createConversation,
    updateConversation,
    deleteConversation,
    addMessage
  };
};
```

## Layout Architecture

### Responsive Design

```
Desktop Layout:
┌─────────────────────────────────────────────────────────┐
│ [Sidebar - 320px] │ [Main Content - flex-1]             │
│                   │ ┌─────────────────────────────────┐ │
│ • Conversations   │ │ Header (conversation title)     │ │
│ • New Chat        │ ├─────────────────────────────────┤ │
│                   │ │ Chat Messages (scrollable)      │ │
│                   │ │                                 │ │
│                   │ ├─────────────────────────────────┤ │
│                   │ │ Input Area (fixed)              │ │
│                   │ └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘

Mobile Layout:
┌─────────────────────────────────────────────────────────┐
│ [Main Content - full width]                            │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Header (with menu button)                           │ │
│ ├─────────────────────────────────────────────────────┤ │
│ │ Chat Messages (scrollable)                          │ │
│ │                                                     │ │
│ ├─────────────────────────────────────────────────────┤ │
│ │ Input Area (fixed)                                  │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Performance Optimizations

### React Optimizations

```typescript
// Memoized components to prevent unnecessary re-renders
const ConversationCard = React.memo<ConversationCardProps>(({ 
  conversation, 
  onSelect, 
  onEdit, 
  onDelete 
}) => {
  // Component implementation
});

// Optimistic updates for better UX
const addMessageOptimistic = async (content: string) => {
  const tempMessage = {
    id: `temp-${Date.now()}`,
    content,
    role: 'user',
    created_at: new Date().toISOString()
  };
  
  setMessages(prev => [...prev, tempMessage]);
  
  try {
    const realMessage = await addMessage(conversationId, 'user', content);
    setMessages(prev => 
      prev.map(msg => msg.id === tempMessage.id ? realMessage : msg)
    );
  } catch (error) {
    setMessages(prev => prev.filter(msg => msg.id !== tempMessage.id));
    throw error;
  }
};
```

## Mobile Experience

### Touch Interactions

```typescript
// Auto-close sidebar on mobile after conversation selection
const handleConversationTouch = (conversationId: string) => {
  onConversationSelect(conversationId);
  
  if (window.innerWidth < 768) {
    onToggle();
  }
};
```

### Viewport Handling

```css
@media (max-width: 768px) {
  .main-layout {
    height: 100vh;
    height: 100dvh; /* Dynamic viewport height */
  }
}
```

## Error Handling

### Error Boundaries

```typescript
class ChatErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <Button onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Key Features

### Conversation Management
- ✅ Persistent chat history with database storage
- ✅ Auto-generated conversation titles
- ✅ Inline editing of conversation titles
- ✅ Delete conversations with confirmation
- ✅ Real-time message counts and timestamps

### Modern UI/UX
- ✅ Claude-style auto-hiding scrollbars
- ✅ Smooth auto-scroll to new messages
- ✅ Loading states with integrated indicators
- ✅ Mobile-responsive design with collapsible sidebar
- ✅ Touch-friendly interactions

### Performance
- ✅ Optimized React rendering with memoization
- ✅ Optimistic updates for better perceived performance
- ✅ Proper scroll containment
- ✅ Efficient state management

### Accessibility
- ✅ Keyboard navigation support
- ✅ Screen reader friendly markup
- ✅ High contrast support
- ✅ Touch accessibility on mobile

This architecture provides a solid foundation for a modern chat interface that rivals commercial AI chat applications like Claude, with excellent performance and user experience across all devices. 