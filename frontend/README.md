# Sales Insights Agent Frontend

A modern React frontend built with TypeScript, Vite, and Tailwind CSS for the Sales Insights Agent platform. Features an AI-powered chat interface for interacting with sales insights extracted from Gmail emails.

## 🚀 Features

### Core Functionality
- **AI Chat Interface**: Assistant-UI powered conversational interface
- **Real-time Insights**: Display of leads, action items, and urgent follow-ups
- **Interactive Components**: Custom tool components for insight visualization
- **Responsive Design**: Modern UI with Tailwind CSS and Heroicons
- **Type Safety**: Full TypeScript implementation with strict type checking

### Insight Visualization
- **Lead Management**: Display new leads with contact information and company details
- **Action Items**: Task management with priority levels and due dates
- **Urgent Follow-ups**: Time-sensitive communications with urgency scoring
- **Suggestion Chips**: Quick access buttons for common insight queries

## 🏗️ Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 6 with HMR (Hot Module Replacement)
- **Styling**: Tailwind CSS 4 with PostCSS
- **Icons**: Heroicons React components
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios for API communication
- **Chat Interface**: Assistant-UI React components
- **Linting**: ESLint with TypeScript and React plugins

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable React components
│   │   └── SuggestionChips.tsx
│   ├── tools/              # Insight visualization components
│   │   ├── LeadListComponent.tsx
│   │   ├── ActionItemListComponent.tsx
│   │   └── UrgentFollowupListComponent.tsx
│   ├── App.tsx             # Main application component
│   ├── main.tsx            # React DOM entry point
│   └── index.css           # Global styles with Tailwind
├── public/                 # Static assets
├── dist/                   # Built application
└── index.html              # HTML template
```

## 🛠️ Setup & Development

### Prerequisites
- Node.js 18+
- pnpm package manager

### Installation
```bash
cd frontend
pnpm install
```

### Environment Configuration
Create `.env` file:
```env
VITE_API_URL=http://localhost:4000
```

### Development Server
```bash
pnpm dev
```
Starts development server on `http://localhost:5173` with hot reload.

### Build for Production
```bash
pnpm build
```
Builds optimized production bundle to `dist/` directory.

### Preview Production Build
```bash
pnpm preview
```
Serves the production build locally for testing.

### Linting
```bash
pnpm lint
```
Runs ESLint to check code quality and TypeScript types.

## 🧩 Components

### Main Application (`App.tsx`)
- **Chat Interface**: Assistant-UI integration for conversational AI
- **State Management**: TanStack Query for API data fetching
- **Tool Integration**: Custom tool components for insight display
- **Mock Data**: Development user ID and API configuration

### Suggestion Chips (`SuggestionChips.tsx`)
Interactive buttons for quick insight queries:
- "Show me new leads" - Fetches and displays recent leads
- "What action items do I have?" - Shows pending action items
- "Any urgent follow-ups?" - Displays time-sensitive items

### Tool Components

#### LeadListComponent (`tools/LeadListComponent.tsx`)
Displays new sales leads with:
- Contact name and company information
- Email addresses and phone numbers
- Lead source identification
- Email viewing functionality

**Expected Data Structure:**
```typescript
interface Lead {
  id: string;
  email_id: string;
  content: {
    name?: string;
    company?: string;
    email?: string;
    phone?: string;
    source?: string;
  };
  created_at: string;
}
```

#### ActionItemListComponent (`tools/ActionItemListComponent.tsx`)
Shows action items with:
- Task descriptions and context
- Priority levels (high/medium/low)
- Due dates and assignees
- Related email references

**Expected Data Structure:**
```typescript
interface ActionItem {
  id: string;
  email_id: string;
  content: {
    task?: string;
    description?: string;
    priority?: 'high' | 'medium' | 'low';
    due_date?: string;
    assignee?: string;
  };
  created_at: string;
}
```

#### UrgentFollowupListComponent (`tools/UrgentFollowupListComponent.tsx`)
Displays urgent follow-ups with:
- Urgency reasons and scoring
- Contact information
- Required follow-up actions
- Deadlines and timing

**Expected Data Structure:**
```typescript
interface UrgentFollowup {
  id: string;
  email_id: string;
  content: {
    reason_for_urgency?: string;
    urgency_score?: number;
    contact_name?: string;
    follow_up_action?: string;
    deadline?: string;
  };
  created_at: string;
}
```

## 🎨 Styling & Design

### Tailwind CSS Configuration
- **Content Sources**: Scans all TypeScript/JavaScript files for classes
- **Custom Theme**: Extended with project-specific design tokens
- **Responsive Design**: Mobile-first approach with responsive utilities

### Design System
- **Colors**: Professional color palette for business applications
- **Typography**: Clean, readable font hierarchy
- **Spacing**: Consistent spacing scale using Tailwind utilities
- **Components**: Reusable component patterns with consistent styling

### Icons
Uses Heroicons for consistent iconography:
- `UserIcon` - User and contact representations
- `EnvelopeIcon` - Email-related actions
- `ExclamationTriangleIcon` - Urgent items
- `ClockIcon` - Time-sensitive elements

## 🔌 API Integration

### TanStack Query Setup
```typescript
const queryClient = new QueryClient();

// Wrap app with QueryClientProvider
<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

### API Communication
- **Base URL**: Configurable via `VITE_API_URL` environment variable
- **HTTP Client**: Axios with centralized configuration
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Loading States**: Proper loading indicators for async operations

### Data Fetching Patterns
- **Insight Counts**: Real-time dashboard metrics
- **Tool Calls**: Server-side tool execution for AI responses
- **Caching**: Intelligent caching with TanStack Query

## 🤖 AI Integration

### Assistant-UI Integration
The frontend uses Assistant-UI React components for:
- **Conversation Management**: Multi-turn chat conversations
- **Tool Rendering**: Custom tool components for insight display
- **Message History**: Persistent conversation state
- **Streaming Responses**: Real-time AI response streaming

### Tool Call Handling
Custom tool components are registered and rendered based on AI responses:
```typescript
const toolComponents = {
  LeadListComponent,
  ActionItemListComponent,
  UrgentFollowupListComponent
};
```

## 📱 Responsive Design

### Breakpoint Strategy
- **Mobile First**: Base styles for mobile devices
- **Tablet**: `md:` prefix for tablet-specific styles
- **Desktop**: `lg:` and `xl:` prefixes for larger screens

### Component Responsiveness
- **Grid Layouts**: Responsive grid systems for insight lists
- **Navigation**: Collapsible navigation for mobile devices
- **Typography**: Scalable text sizes across devices

## 🔧 Configuration Files

### Vite Configuration (`vite.config.ts`)
```typescript
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
```

### TypeScript Configuration
- **Strict Mode**: Enabled for better type safety
- **Path Mapping**: Configured for clean imports
- **React Types**: Full React 18 type definitions

### ESLint Configuration
- **TypeScript Rules**: Comprehensive TypeScript linting
- **React Rules**: React-specific best practices
- **Import Rules**: Consistent import ordering and formatting

## 🚀 Build & Deployment

### Development Build
- **Hot Reload**: Instant updates during development
- **Source Maps**: Full debugging support
- **Type Checking**: Real-time TypeScript error reporting

### Production Build
- **Optimization**: Minified and optimized bundle
- **Code Splitting**: Automatic code splitting for better performance
- **Asset Optimization**: Compressed images and assets
- **Bundle Analysis**: Size analysis and optimization recommendations

### Build Output
```
dist/
├── assets/          # Optimized CSS and JS bundles
├── index.html       # Production HTML
└── vite.svg         # Static assets
```

## 🐛 Troubleshooting

### Common Issues
1. **API Connection**: Verify `VITE_API_URL` environment variable
2. **Build Errors**: Check TypeScript types and imports
3. **Styling Issues**: Ensure Tailwind classes are properly configured
4. **Component Errors**: Verify prop types match expected interfaces

### Development Tips
- Use React DevTools for component debugging
- Check browser console for runtime errors
- Verify API responses match expected data structures
- Test responsive design across different screen sizes

## 🔄 Future Enhancements

### Planned Features
- **Real-time Updates**: WebSocket integration for live insights
- **Advanced Filtering**: Filter insights by date, priority, or type
- **Export Functionality**: Export insights to CSV or PDF
- **User Preferences**: Customizable dashboard layouts
- **Offline Support**: Service worker for offline functionality
