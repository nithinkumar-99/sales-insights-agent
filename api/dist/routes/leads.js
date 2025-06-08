const leadsRoutes = async (fastify) => {
    // GET /api/leads - Get all leads with optional filtering
    fastify.get('/leads', async (request, reply) => {
        try {
            const { status, limit = 50, offset = 0 } = request.query;
            let query = fastify.supabase
                .from('leads')
                .select('*')
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);
            if (status) {
                query = query.eq('status', status);
            }
            const { data: leads, error } = await query;
            if (error) {
                fastify.log.error('Database error:', error);
                return reply.status(500).send({
                    error: 'Database Error',
                    message: 'Failed to fetch leads'
                });
            }
            // Transform database results to match frontend interface
            const transformedLeads = (leads || []).map(lead => ({
                id: lead.id,
                name: lead.name,
                email: lead.email,
                company: lead.company,
                score: lead.score,
                status: lead.status,
                lastContact: lead.last_contact ? new Date(lead.last_contact) : undefined,
                source: lead.source,
                createdAt: new Date(lead.created_at),
                updatedAt: new Date(lead.updated_at)
            }));
            return reply.send(transformedLeads);
        }
        catch (error) {
            fastify.log.error('Leads fetch error:', error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: 'Failed to fetch leads'
            });
        }
    });
    // GET /api/leads/new - Get new leads (convenience endpoint)
    fastify.get('/leads/new', async (request, reply) => {
        try {
            const { data: leads, error } = await fastify.supabase
                .from('leads')
                .select('*')
                .eq('status', 'new')
                .order('created_at', { ascending: false })
                .limit(20);
            if (error) {
                fastify.log.error('Database error:', error);
                return reply.status(500).send({
                    error: 'Database Error',
                    message: 'Failed to fetch new leads'
                });
            }
            const transformedLeads = (leads || []).map(lead => ({
                id: lead.id,
                name: lead.name,
                email: lead.email,
                company: lead.company,
                score: lead.score,
                status: lead.status,
                lastContact: lead.last_contact ? new Date(lead.last_contact) : undefined,
                source: lead.source,
                createdAt: new Date(lead.created_at),
                updatedAt: new Date(lead.updated_at)
            }));
            return reply.send(transformedLeads);
        }
        catch (error) {
            fastify.log.error('New leads fetch error:', error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: 'Failed to fetch new leads'
            });
        }
    });
    // POST /api/leads - Create a new lead
    fastify.post('/leads', async (request, reply) => {
        try {
            const { name, email, company, source } = request.body;
            if (!name || !email) {
                return reply.status(400).send({
                    error: 'Bad Request',
                    message: 'Name and email are required'
                });
            }
            const { data: lead, error } = await fastify.supabase
                .from('leads')
                .insert({
                name,
                email,
                company,
                source,
                status: 'new',
                score: 0
            })
                .select()
                .single();
            if (error) {
                fastify.log.error('Database error:', error);
                return reply.status(500).send({
                    error: 'Database Error',
                    message: 'Failed to create lead'
                });
            }
            const transformedLead = {
                id: lead.id,
                name: lead.name,
                email: lead.email,
                company: lead.company,
                score: lead.score,
                status: lead.status,
                lastContact: lead.last_contact ? new Date(lead.last_contact) : undefined,
                source: lead.source,
                createdAt: new Date(lead.created_at),
                updatedAt: new Date(lead.updated_at)
            };
            return reply.status(201).send(transformedLead);
        }
        catch (error) {
            fastify.log.error('Lead creation error:', error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: 'Failed to create lead'
            });
        }
    });
    // PUT /api/leads/:id - Update a lead
    fastify.put('/leads/:id', async (request, reply) => {
        try {
            const { id } = request.params;
            const updates = request.body;
            const { data: lead, error } = await fastify.supabase
                .from('leads')
                .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
                .eq('id', id)
                .select()
                .single();
            if (error) {
                if (error.code === 'PGRST116') {
                    return reply.status(404).send({
                        error: 'Not Found',
                        message: 'Lead not found'
                    });
                }
                fastify.log.error('Database error:', error);
                return reply.status(500).send({
                    error: 'Database Error',
                    message: 'Failed to update lead'
                });
            }
            const transformedLead = {
                id: lead.id,
                name: lead.name,
                email: lead.email,
                company: lead.company,
                score: lead.score,
                status: lead.status,
                lastContact: lead.last_contact ? new Date(lead.last_contact) : undefined,
                source: lead.source,
                createdAt: new Date(lead.created_at),
                updatedAt: new Date(lead.updated_at)
            };
            return reply.send(transformedLead);
        }
        catch (error) {
            fastify.log.error('Lead update error:', error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: 'Failed to update lead'
            });
        }
    });
    // DELETE /api/leads/:id - Delete a lead
    fastify.delete('/leads/:id', async (request, reply) => {
        try {
            const { id } = request.params;
            const { error } = await fastify.supabase
                .from('leads')
                .delete()
                .eq('id', id);
            if (error) {
                fastify.log.error('Database error:', error);
                return reply.status(500).send({
                    error: 'Database Error',
                    message: 'Failed to delete lead'
                });
            }
            return reply.status(204).send();
        }
        catch (error) {
            fastify.log.error('Lead deletion error:', error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: 'Failed to delete lead'
            });
        }
    });
};
export default leadsRoutes;
//# sourceMappingURL=leads.js.map