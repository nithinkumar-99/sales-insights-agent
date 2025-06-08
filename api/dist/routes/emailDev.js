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
    // GET /api/emails/urgent - Get urgent/high priority emails
    fastify.get('/urgent', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { user_id } = request.query;
            // For now, return mock data since we don't have user authentication yet
            // TODO: Implement proper user authentication and fetch real urgent emails
            const mockUrgentEmails = [
                {
                    id: '1',
                    subject: 'URGENT: Q4 Budget Approval Needed',
                    sender: 'finance@company.com',
                    snippet: 'We need your approval for the Q4 budget by end of day...',
                    priority: 'high',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                    isRead: false
                },
                {
                    id: '2',
                    subject: 'Re: Partnership Proposal - Response Required',
                    sender: 'partnerships@bigclient.com',
                    snippet: 'Following up on our partnership discussion. Can we schedule...',
                    priority: 'high',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
                    isRead: false
                },
                {
                    id: '3',
                    subject: 'Lead Follow-up: Enterprise Client Interest',
                    sender: 'leads@salesplatform.com',
                    snippet: 'New enterprise lead showing strong interest in our solution...',
                    priority: 'medium',
                    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
                    isRead: true
                }
            ];
            return reply.send(mockUrgentEmails);
        }
        catch (error) {
            fastify.log.error('Error in /emails/urgent:', error);
            return reply.status(500).send({ error: 'Internal server error' });
        }
    });
    // GET /api/emails/summary - Get email summary for the day
    fastify.get('/summary', async (request, reply) => {
        const supabaseAdmin = createSupabaseAdmin();
        try {
            const { user_id } = request.query;
            // For now, return mock data since we don't have user authentication yet
            // TODO: Implement proper user authentication and fetch real email summary
            const mockEmailSummary = [
                {
                    id: '1',
                    subject: 'Weekly Sales Report',
                    sender: 'analytics@company.com',
                    snippet: 'This week\'s sales performance shows a 15% increase...',
                    priority: 'medium',
                    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                    isRead: false
                },
                {
                    id: '2',
                    subject: 'New Lead: Tech Startup Inquiry',
                    sender: 'website@company.com',
                    snippet: 'A new lead has submitted an inquiry through our website...',
                    priority: 'high',
                    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                    isRead: false
                },
                {
                    id: '3',
                    subject: 'Meeting Reminder: Client Demo Tomorrow',
                    sender: 'calendar@company.com',
                    snippet: 'Reminder: You have a client demo scheduled for tomorrow...',
                    priority: 'medium',
                    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
                    isRead: true
                },
                {
                    id: '4',
                    subject: 'Contract Renewal: ABC Corp',
                    sender: 'contracts@company.com',
                    snippet: 'ABC Corp contract is up for renewal next month...',
                    priority: 'medium',
                    timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000), // 7 hours ago
                    isRead: true
                },
                {
                    id: '5',
                    subject: 'Team Update: New Sales Tools Available',
                    sender: 'team@company.com',
                    snippet: 'We\'ve rolled out new sales tools to help improve...',
                    priority: 'low',
                    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
                    isRead: true
                }
            ];
            return reply.send(mockEmailSummary);
        }
        catch (error) {
            fastify.log.error('Error in /emails/summary:', error);
            return reply.status(500).send({ error: 'Internal server error' });
        }
    });
};
export default emailDevRoutes;
//# sourceMappingURL=emailDev.js.map