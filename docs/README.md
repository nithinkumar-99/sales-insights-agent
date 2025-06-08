# Sales Insights Agent - Documentation

Welcome to the comprehensive documentation for the Sales Insights Agent, an AI-powered sales assistant with advanced MCP (Model Context Protocol) capabilities.

## 📚 Documentation Overview

This documentation covers all aspects of the Sales Insights Agent, from system architecture to deployment and usage.

### **Core Documentation**

- **[System Architecture Overview](SystemArchitectureOverview.md)** - Complete system design and data flow
- **[Environment & Deployment](Environment_And_Deployment.md)** - Setup, configuration, and deployment guide
- **[Frontend Integration Action Plan](Frontend_Integration_Action_Plan.md)** - UI integration and component guide

### **Technical Specifications**

- **[LLM & Gemini API Integration](TechSpec_LLM_GeminiAPI.md)** - AI integration and MCP implementation
- **[Data & Supabase Integration](TechSpec_Data_Supabase.md)** - Database schema and data management
- **[Gmail MCP Integration](TechSpec_Gmail_MCP.md)** - Email processing and OAuth integration
- **[UI & Assistant Integration](TechSpec_UI_AssistantUI.md)** - Frontend chat interface and components

### **Feature Documentation**

- **[New Lead Identification](Feature_NewLeadIdentification.md)** - AI-powered lead detection
- **[Action Item Extraction](Feature_ActionItemExtraction.md)** - Task extraction from emails
- **[Urgent Follow-up Detection](Feature_UrgentFollowupDetection.md)** - Priority email identification
- **[Email Summarization](Feature_EmailSummarization.md)** - AI email analysis

### **Development & Verification**

- **[Data Flow Verification Summary](DataFlow_Verification_Summary.md)** - System testing and validation
- **[Development Roadmap Phase 1](DevelopmentRoadmap_Phase1_Tasks.md)** - Implementation milestones

## 🚀 Quick Start Guide

### 1. System Requirements
- **Python 3.12+** for backend
- **Node.js 18+** and **pnpm** for frontend
- **Google Cloud Project** with Gmail API enabled
- **Supabase** project with required tables
- **Gemini AI API** key

### 2. Installation
```bash
# Clone repository
git clone <your-repo-url>
cd sales-insights-agent

# Backend setup
cd api
pip install -r requirements.txt

# Frontend setup
cd ../frontend
pnpm install
```

### 3. Configuration
Set up environment variables as detailed in [Environment & Deployment](Environment_And_Deployment.md).

### 4. Development
```bash
# Start backend (from api/ directory)
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 3001 --log-level debug

# Start frontend (from frontend/ directory)
pnpm dev
```

## 🏗️ Architecture Overview

The Sales Insights Agent is built with a modern, scalable architecture:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   External      │
│   (React/Vite)  │◄──►│   (FastAPI)     │◄──►│   Services      │
│                 │    │                 │    │                 │
│ • Assistant UI  │    │ • MCP Agent     │    │ • Supabase DB   │
│ • Chat Interface│    │ • Tool Registry │    │ • Gmail API     │
│ • Dynamic UI    │    │ • AI Integration│    │ • Gemini AI     │
│ • Components    │    │ • Auth & Security│   │ • OAuth2        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### **MCP Agent Flow**
```
User Message → MCP Agent → Gemini AI → Tool Calls → Data Sources → AI Response → Frontend UI
```

## 🔧 Key Features

### **AI-Powered MCP Agent**
- **Intelligent Chat Interface**: Advanced conversational AI with tool-calling capabilities
- **MCP Tool Integration**: Seamless integration with sales tools and data sources
- **Context-Aware Responses**: Maintains conversation history and context
- **Hybrid UI Components**: Dynamic frontend components triggered by AI responses

### **Lead Management**
- **Automated Lead Detection**: AI-powered identification of new leads from emails
- **Lead Scoring & Prioritization**: Intelligent ranking based on engagement and potential
- **Lead Lifecycle Tracking**: Complete pipeline management from discovery to conversion

### **Email Intelligence**
- **Gmail Integration**: Secure OAuth2 integration with encrypted token storage
- **AI Email Analysis**: Gemini AI-powered email content analysis and summarization
- **Urgent Follow-up Detection**: Automatic identification of time-sensitive communications
- **Action Item Extraction**: AI extraction of tasks and follow-ups from email content

### **Sales Pipeline Analytics**
- **Pipeline Insights**: Comprehensive analytics on sales performance
- **Actionable Recommendations**: AI-generated suggestions for sales optimization
- **Performance Metrics**: Track conversion rates, response times, and engagement

## 🛠️ Technology Stack

### **Backend**
- **Python 3.12** with FastAPI
- **Pydantic** for data validation and serialization
- **Google Generative AI** (Gemini) for intelligent analysis
- **Supabase** for database and real-time features
- **Google APIs** for Gmail and OAuth integration
- **AES-256-GCM** encryption for secure token storage

### **Frontend**
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Assistant UI** for advanced chat interface
- **TanStack Query** for state management
- **Dynamic Component System** for AI-triggered UI

### **AI & Tools**
- **Gemini 1.5 Flash** for fast, intelligent responses
- **MCP (Model Context Protocol)** for tool integration
- **Function Calling** for structured AI interactions
- **Tool Registry** for extensible functionality

## 📊 Database Schema

The system uses a comprehensive database schema designed for scalability and performance:

### **Core Tables**
- **users**: User authentication and profile data
- **emails**: Gmail integration and email storage
- **insights**: AI-generated insights and analysis
- **thread_messages**: Conversation history and persistence

### **Key Features**
- **Row Level Security (RLS)**: Secure data access
- **Real-time Subscriptions**: Live data updates
- **Optimized Indexes**: Fast query performance
- **JSONB Storage**: Flexible data structures

## 🔒 Security Features

- **OAuth2 Authentication**: Secure Google authentication
- **Token Encryption**: AES-256-GCM encryption for Gmail tokens
- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: Pydantic models for all API inputs
- **SQL Injection Protection**: Parameterized queries via Supabase

## 🚀 Deployment Options

### **Development**
- Local development with hot reload
- Docker containers for consistent environments
- Environment-specific configurations

### **Production**
- **Frontend**: Vercel, Netlify, or static hosting
- **Backend**: Railway, Heroku, DigitalOcean, or cloud platforms
- **Database**: Supabase managed service
- **Monitoring**: Structured logging and error tracking

## 🧪 Testing & Quality Assurance

### **Testing Strategy**
- **Unit Tests**: Individual component testing
- **Integration Tests**: End-to-end workflow testing
- **API Tests**: Endpoint validation and performance
- **UI Tests**: Frontend component and interaction testing

### **Quality Tools**
- **Type Safety**: Full TypeScript/Python type annotations
- **Code Formatting**: Prettier, Black, and ESLint
- **Security Scanning**: Dependency vulnerability checks
- **Performance Monitoring**: Response time and resource usage tracking

## 📈 Performance & Scalability

### **Optimization Features**
- **Async Processing**: Non-blocking operations throughout
- **Database Indexing**: Optimized query performance
- **Caching**: Strategic caching for frequently accessed data
- **Connection Pooling**: Efficient database connections

### **Scalability Considerations**
- **Horizontal Scaling**: Stateless backend design
- **Load Balancing**: Multiple instance support
- **Database Scaling**: Supabase auto-scaling capabilities
- **CDN Integration**: Static asset optimization

## 🔮 Roadmap & Future Enhancements

### **Phase 1 (Current)**
- ✅ MCP Agent implementation
- ✅ Gemini AI integration
- ✅ Basic lead and email management
- ✅ OAuth2 authentication

### **Phase 2 (Planned)**
- [ ] Advanced lead scoring algorithms
- [ ] Calendar integration for meeting scheduling
- [ ] Multi-language support
- [ ] Mobile app development

### **Phase 3 (Future)**
- [ ] Advanced analytics dashboard
- [ ] CRM integrations (Salesforce, HubSpot)
- [ ] Voice interface capabilities
- [ ] Advanced email templates and automation

## 🤝 Contributing

We welcome contributions to the Sales Insights Agent! Please see our contributing guidelines:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes** with proper testing
4. **Update documentation** as needed
5. **Submit a pull request** with detailed description

### **Development Guidelines**
- Follow Python PEP 8 for backend code
- Use TypeScript strict mode for frontend
- Add comprehensive type hints and docstrings
- Update tests and documentation for all changes
- Ensure all tests pass before submitting

## 📞 Support & Community

### **Getting Help**
1. **Documentation**: Check this comprehensive documentation first
2. **Issues**: Create detailed GitHub issues for bugs or feature requests
3. **Discussions**: Join community discussions for questions and ideas
4. **Contact**: Reach out to the development team for urgent matters

### **Community Resources**
- **GitHub Repository**: Source code and issue tracking
- **Documentation Site**: Comprehensive guides and tutorials
- **Community Forum**: User discussions and support
- **Developer Blog**: Updates, tutorials, and best practices

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](../LICENSE) file for details.

---

**Last Updated**: December 2024  
**Version**: 2.0.0  
**Status**: Active Development