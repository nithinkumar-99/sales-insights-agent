import 'dotenv/config';
import Fastify from 'fastify';
import { createClient } from '@supabase/supabase-js';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import emailDevRoutes from './routes/emailDev.js';
import chatRoutes from './routes/chat.js';
import leadsRoutes from './routes/leads.js';
import { insightUiRoutes } from './routes/insightUi.js';
// Environment variables validation
const requiredEnvVars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_KEY',
    'GOOGLE_OAUTH_CLIENT_ID',
    'GOOGLE_OAUTH_CLIENT_SECRET',
    'GOOGLE_OAUTH_REDIRECT_URI',
    'ENCRYPTION_KEY_GMAIL_TOKENS'
];
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`Missing required environment variable: ${envVar}`);
        process.exit(1);
    }
}
// Initialize Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
// Initialize Fastify
const fastify = Fastify({
    logger: {
        level: process.env.LOG_LEVEL || 'info'
    }
});
// Register CORS plugin
await fastify.register(import('@fastify/cors'), {
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    credentials: true
});
// Add Supabase client to Fastify context
fastify.decorate('supabase', supabase);
// Register routes
await fastify.register(healthRoutes, { prefix: '/api' });
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(emailDevRoutes, { prefix: '/api/emails' });
await fastify.register(chatRoutes, { prefix: '/api' });
await fastify.register(leadsRoutes, { prefix: '/api' });
await fastify.register(insightUiRoutes);
// Global error handler
fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);
    reply.status(500).send({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
});
// Start server
const start = async () => {
    try {
        const port = parseInt(process.env.PORT || '3001', 10);
        const host = process.env.HOST || '0.0.0.0';
        await fastify.listen({ port, host });
        fastify.log.info(`Sales Insights Agent API server listening on ${host}:${port}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};
start();
// Graceful shutdown
const gracefulShutdown = async (signal) => {
    fastify.log.info(`Received ${signal}, shutting down gracefully`);
    try {
        await fastify.close();
        process.exit(0);
    }
    catch (err) {
        fastify.log.error('Error during shutdown:', err);
        process.exit(1);
    }
};
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
//# sourceMappingURL=index.js.map