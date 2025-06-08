# Sales Insights Agent - Frontend

A modern, AI-powered sales assistant frontend built with React, TypeScript, and Tailwind CSS. This is the Lead Gen Buddy AI interface integrated with the Sales Insights Agent backend.

## 🚀 Features

### **Modern Chat Interface**
- Conversational AI assistant powered by Gemini
- Real-time message exchange with loading indicators
- Responsive design optimized for all devices
- Error handling with user-friendly feedback

### **Quick Action Buttons**
- "Show new leads" - Fetch and display recent leads
- "Any urgent emails?" - Check for high-priority communications
- "Summarize today's top actions" - Get AI-generated task summaries
- Direct integration with backend APIs

### **Responsive Design**
- Mobile-first approach with collapsible sidebar
- Modern UI components from shadcn/ui
- Tailwind CSS for consistent styling
- Dark/light theme support (future enhancement)

## 🛠️ Tech Stack

- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for utility-first styling
- **shadcn/ui** for modern, accessible UI components
- **React Query** for efficient state management
- **React Router** for client-side navigation
- **Lucide React** for consistent iconography

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── ChatInterface.tsx
│   │   ├── Sidebar.tsx
│   │   ├── ActionButtons.tsx
│   │   └── MessageBubble.tsx
│   ├── lib/                # Utilities and services
│   │   ├── api.ts          # Backend API integration
│   │   └── utils.ts        # Helper functions
│   ├── hooks/              # Custom React hooks
│   │   └── use-toast.ts    # Toast notifications
│   ├── pages/              # Page components
│   │   ├── Index.tsx       # Main application page
│   │   └── NotFound.tsx    # 404 error page
│   ├── App.tsx             # Root application component
│   ├── main.tsx            # Application entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── dist/                   # Built application (generated)
├── package.json            # Dependencies and scripts
├── vite.config.ts          # Vite configuration
├── tailwind.config.ts      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Backend API running on port 3001

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3001
```

## 🔧 Configuration

### Vite Configuration
The frontend is configured to proxy API requests to the backend:

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
```

### API Integration
All backend communication is handled through the API service:

```typescript
// src/lib/api.ts
const API_BASE_URL = '/api';

export const api = {
  sendMessage: (message: string) => Promise<{response: string}>,
  getLeads: () => Promise<Lead[]>,
  getUrgentEmails: () => Promise<EmailSummary[]>,
  // ... more API methods
};
```

## 🎯 Key Components

### ChatInterface
The main chat component that handles user interactions:
- Message input and display
- AI response handling
- Loading states and error management
- Integration with backend chat API

### ActionButtons
Quick access buttons for common sales operations:
- Configurable action items
- Direct API integration
- Contextual AI responses

### Sidebar
Navigation and user interface:
- Chat history (placeholder)
- User profile display
- Collapsible mobile design

## 📡 API Integration

### Available Endpoints
The frontend integrates with these backend endpoints:

#### Chat
- `POST /api/chat` - Send message to AI assistant
- `GET /api/chat/history` - Get conversation history

#### Leads
- `GET /api/leads` - Get all leads
- `GET /api/leads/new` - Get new leads
- `POST /api/leads` - Create new lead

#### Emails
- `GET /api/emails/urgent` - Get urgent emails
- `GET /api/emails/summary` - Get email summary

#### Authentication
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/status` - Check auth status

### Error Handling
Comprehensive error handling with user feedback:
- Network error detection
- API error response handling
- User-friendly error messages
- Retry mechanisms for failed requests

## 🎨 Styling

### Tailwind CSS
Utility-first CSS framework for rapid development:
- Responsive design utilities
- Custom color palette
- Component-specific styling
- Dark mode support (future)

### shadcn/ui Components
Modern, accessible UI components:
- Button, Input, Toast components
- Consistent design system
- Customizable themes
- TypeScript support

## 🧪 Development

### Available Scripts

```bash
# Development
pnpm dev          # Start dev server on port 3000
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm lint         # Run ESLint

# Type Checking
pnpm type-check   # Run TypeScript compiler check
```

### Development Workflow
1. Start the backend API server on port 3001
2. Start the frontend dev server: `pnpm dev`
3. Open http://localhost:3000 in your browser
4. Make changes and see live updates

### Code Quality
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting (recommended)
- Component-based architecture

## 🚀 Deployment

### Build Process
```bash
# Create production build
pnpm build

# Output will be in dist/ directory
```

### Deployment Options
- **Vercel**: Connect GitHub repo for automatic deployments
- **Netlify**: Drag and drop dist/ folder or connect repo
- **Static Hosting**: Upload dist/ contents to any static host

### Environment Variables for Production
Set these in your hosting platform:
```env
VITE_API_URL=https://your-api-domain.com
```

## 🔮 Future Enhancements

### Planned Features
1. **User Authentication**: Google OAuth integration
2. **Conversation History**: Persistent chat storage
3. **Real-time Updates**: WebSocket integration
4. **Advanced Lead Management**: Pipeline visualization
5. **Email Management**: Full email interface
6. **Analytics Dashboard**: Sales performance metrics

### Technical Improvements
1. **Testing**: Unit and integration tests
2. **Performance**: Code splitting and lazy loading
3. **Accessibility**: WCAG compliance
4. **PWA**: Progressive Web App features
5. **Offline Support**: Service worker integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes with proper TypeScript types
4. Test your changes thoroughly
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Use existing UI components when possible
- Maintain responsive design principles
- Add proper error handling
- Update documentation for new features

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the main project documentation
- Review the API integration guide
- Create an issue in the repository
- Refer to the action plan document for future enhancements
