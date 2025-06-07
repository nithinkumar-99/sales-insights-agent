# Environment Configuration & Deployment Guide

## 🌍 Environment Variables

### Backend API Configuration

#### Required Environment Variables

**Supabase Configuration**
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_service_role_key
```

**Google OAuth2 Configuration**
```env
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:4000/api/auth/google/callback
```

**Token Encryption**
```env
ENCRYPTION_KEY_GMAIL_TOKENS=your_32_character_encryption_key
```

**Google Gemini AI**
```env
GEMINI_API_KEY=your_gemini_api_key_from_google_ai_studio
```

#### Optional Environment Variables

**Server Configuration**
```env
PORT=4000                    # API server port (default: 4000)
HOST=0.0.0.0                # Server host (default: 0.0.0.0)
LOG_LEVEL=info              # Logging level (default: info)
NODE_ENV=development        # Environment mode (development/production)
```

### Frontend Configuration

**API Connection**
```env
VITE_API_URL=http://localhost:4000
```

## 🔧 Environment Setup

### Development Environment

#### 1. API Environment Setup
```bash
cd api
cp .env.example .env
# Edit .env with your configuration values
```

#### 2. Frontend Environment Setup
```bash
cd frontend
echo "VITE_API_URL=http://localhost:4000" > .env
```

#### 3. Google Cloud Console Setup

**Enable APIs:**
1. Gmail API
2. Google+ API (for user info)

**OAuth2 Configuration:**
1. Create OAuth2 credentials
2. Add authorized redirect URI: `http://localhost:4000/api/auth/google/callback`
3. Configure consent screen with appropriate scopes

**Required OAuth2 Scopes:**
- `https://www.googleapis.com/auth/gmail.readonly`
- `https://www.googleapis.com/auth/userinfo.email`
- `https://www.googleapis.com/auth/userinfo.profile`

#### 4. Supabase Setup

**Database Tables:**
Ensure the following tables exist in your Supabase database:

```sql
-- Users table with encrypted token storage
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  gmail_access_token TEXT,      -- Encrypted
  gmail_refresh_token TEXT,     -- Encrypted
  gmail_token_expiry TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Emails table for Gmail message storage
CREATE TABLE emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gmail_message_id TEXT UNIQUE NOT NULL,
  thread_id TEXT,
  subject TEXT,
  from_email TEXT,
  to_email TEXT,
  body_text TEXT,
  body_html TEXT,
  received_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insights table for extracted business intelligence
CREATE TABLE insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email_id UUID REFERENCES emails(id) ON DELETE CASCADE,
  insight_type TEXT CHECK (insight_type IN ('new_lead', 'action_item', 'urgent_follow_up')),
  content JSONB NOT NULL,
  is_new_for_user BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_insights_user_type ON insights(user_id, insight_type);
CREATE INDEX idx_insights_new_for_user ON insights(user_id, is_new_for_user);
CREATE INDEX idx_emails_user_id ON emails(user_id);
CREATE INDEX idx_emails_gmail_message_id ON emails(gmail_message_id);
```

#### 5. Google AI Studio Setup

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Create a new API key
3. Copy the API key to your environment variables

### Production Environment

#### Environment Variable Security

**Encryption Key Generation:**
```bash
# Generate a secure 32-character encryption key
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

**Environment Variable Validation:**
The API validates all required environment variables at startup and will fail to start if any are missing.

#### Production Configuration Example

```env
# Production API Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_production_service_key
GOOGLE_OAUTH_CLIENT_ID=your_production_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_production_client_secret
GOOGLE_OAUTH_REDIRECT_URI=https://your-domain.com/api/auth/google/callback
ENCRYPTION_KEY_GMAIL_TOKENS=your_secure_32_character_key
GEMINI_API_KEY=your_production_gemini_key
PORT=4000
HOST=0.0.0.0
LOG_LEVEL=warn
NODE_ENV=production
```

```env
# Production Frontend Configuration
VITE_API_URL=https://your-api-domain.com
```

## 🚀 Deployment Guide

### Local Development

#### Start Development Servers
```bash
# Install dependencies (from root)
pnpm install

# Start API server (terminal 1)
pnpm dev:api

# Start frontend server (terminal 2)
pnpm dev:frontend
```

**Access Points:**
- Frontend: http://localhost:5173
- API: http://localhost:4000
- Health Check: http://localhost:4000/api/health

### Production Build

#### Build Process
```bash
# Build both API and frontend
pnpm build

# Or build individually
cd api && pnpm build
cd frontend && pnpm build
```

#### Build Outputs
```
api/dist/           # Compiled TypeScript
frontend/dist/      # Optimized React bundle
```

### Production Deployment

#### API Server Deployment

**Using PM2 (Recommended):**
```bash
# Install PM2 globally
npm install -g pm2

# Start API server
cd api
pm2 start dist/index.js --name "sales-insights-api"

# Monitor
pm2 status
pm2 logs sales-insights-api
```

**Using Docker:**
```dockerfile
# api/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

#### Frontend Deployment

**Static Hosting (Vercel, Netlify, etc.):**
```bash
cd frontend
pnpm build
# Deploy dist/ directory to your hosting provider
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Health Monitoring

#### Health Check Endpoints

**API Health:**
```bash
curl http://localhost:4000/api/health
# Response: {"ok": true}
```

**Database Connection:**
```bash
curl http://localhost:4000/api/debug/supabase
# Response: {"success": true, "message": "Supabase connection working"}
```

#### Monitoring Setup

**Log Monitoring:**
```bash
# API logs
pm2 logs sales-insights-api

# System logs
tail -f /var/log/nginx/access.log
```

**Performance Monitoring:**
- Monitor API response times
- Track database query performance
- Monitor Gemini API usage and costs
- Track user engagement metrics

### Security Considerations

#### Production Security Checklist

**Environment Variables:**
- [ ] All sensitive data in environment variables
- [ ] No hardcoded secrets in code
- [ ] Encryption key is 32 characters and secure
- [ ] Different keys for development and production

**API Security:**
- [ ] CORS configured for production domains
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] Error messages sanitized for production

**Database Security:**
- [ ] Row Level Security (RLS) enabled in Supabase
- [ ] Service role key secured
- [ ] Regular backups configured
- [ ] Access logs monitored

**OAuth Security:**
- [ ] Redirect URIs properly configured
- [ ] Tokens encrypted at rest
- [ ] Token refresh logic implemented
- [ ] Scope permissions minimized

### Troubleshooting

#### Common Deployment Issues

**Environment Variable Errors:**
```bash
# Check if all required variables are set
node -e "
const required = [
  'SUPABASE_URL', 'SUPABASE_SERVICE_KEY',
  'GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET',
  'ENCRYPTION_KEY_GMAIL_TOKENS', 'GEMINI_API_KEY'
];
required.forEach(key => {
  if (!process.env[key]) console.log(\`Missing: \${key}\`);
});
"
```

**Database Connection Issues:**
```bash
# Test Supabase connection
curl http://localhost:4000/api/debug/supabase
```

**OAuth Configuration Issues:**
1. Verify redirect URI matches exactly
2. Check OAuth consent screen configuration
3. Ensure required scopes are enabled
4. Verify client ID and secret

**Build Issues:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
pnpm install

# Clear build cache
rm -rf api/dist frontend/dist
pnpm build
```

### Performance Optimization

#### Production Optimizations

**API Performance:**
- Enable gzip compression
- Implement response caching
- Use connection pooling
- Monitor and optimize database queries

**Frontend Performance:**
- Enable CDN for static assets
- Implement service worker for caching
- Optimize bundle size with code splitting
- Use lazy loading for components

**Database Performance:**
- Implement proper indexing
- Use query optimization
- Set up read replicas if needed
- Monitor query performance

### Backup & Recovery

#### Database Backups
- Supabase provides automatic backups
- Implement additional backup strategy for critical data
- Test restore procedures regularly

#### Application Backups
- Version control for code
- Environment variable backups (encrypted)
- Configuration file backups
- Documentation backups

This comprehensive deployment guide ensures a secure, scalable, and maintainable production environment for the Sales Insights Agent.
