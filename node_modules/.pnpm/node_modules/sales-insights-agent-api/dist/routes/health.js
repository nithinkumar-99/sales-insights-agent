const healthRoutes = async (fastify) => {
    // Health check endpoint
    fastify.get('/health', async (request, reply) => {
        return { ok: true };
    });
};
export default healthRoutes;
//# sourceMappingURL=health.js.map