# Sales Insights Agent API

A Node.js backend API built with TypeScript, Fastify, and Supabase for the Sales Insights Agent system.

## Features

- **TypeScript** with strict null checks and ES modules
- **Fastify** web framework for high performance
- **Supabase** client integration (service role)
- **ESLint** with recommended TypeScript configuration
- **Environment variable validation**
- **Graceful shutdown handling**
- **Health check endpoint**

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Configure your environment variables in `.env`:
   ```
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   PORT=3000
   HOST=0.0.0.0
   LOG_LEVEL=info
   NODE_ENV=development
   ```

## Available Commands

- **Development server**: `pnpm dev`
- **Build**: `pnpm build`
- **Start production**: `pnpm start`
- **Lint**: `pnpm lint`
- **Lint and fix**: `pnpm lint:fix`

## API Endpoints

- `GET /api/health` - Health check endpoint, returns `{ ok: true }`

## Architecture

This API follows the system architecture outlined in the documentation:

- **Backend Application Server**: Orchestrates all application logic
- **Supabase Integration**: Ready for database operations and authentication
- **Environment-based Configuration**: Secure secrets management
- **Modular Route Structure**: Organized endpoint definitions

## Development

The server runs with hot-reload during development using `tsx watch`. All TypeScript files are compiled with strict settings including `strictNullChecks` for better type safety.

## Environment Variables

Required:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for backend operations

Optional:
- `PORT`: Server port (default: 3000)
- `HOST`: Server host (default: 0.0.0.0)
- `LOG_LEVEL`: Logging level (default: info)
- `NODE_ENV`: Environment mode (development/production) 