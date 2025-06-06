import { createSupabaseAdmin } from '../lib/googleAuth.js';
const emailDevRoutes = async (fastify) => {
    // GET /api/emails/latest - Fetch latest emails from database
    fastify.get('/latest', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { user_id, limit } = request.query;
            if (!user_id) {
                return reply.status(400).send({ error: 'Missing user_id parameter' });
            }
            // Parse limit with default of 5
            const limitNum = limit ? parseInt(limit, 10) : 5;
            if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
                return reply.status(400).send({ error: 'Invalid limit parameter (must be 1-100)' });
            }
            // Fetch latest emails from database
            const { data: emails, error } = await supabaseAdmin
                .from('emails')
                .select('*')
                .eq('user_id', user_id)
                .order('received_at', { ascending: false })
                .limit(limitNum);
            if (error) {
                fastify.log.error('Database error fetching emails:', error);
                return reply.status(500).send({ error: 'Failed to fetch emails' });
            }
            fastify.log.info(`Fetched ${emails?.length || 0} emails for user ${user_id}`);
            return reply.status(200).send({
                emails: emails || [],
                count: emails?.length || 0,
                user_id,
                limit: limitNum,
            });
        }
        catch (error) {
            fastify.log.error('Error in /emails/latest:', error);
            return reply.status(500).send({ error: 'Internal server error' });
        }
    });
};
export default emailDevRoutes;
//# sourceMappingURL=emailDev.js.map