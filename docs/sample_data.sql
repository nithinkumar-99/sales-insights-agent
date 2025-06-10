-- Sales Insights Agent - Sample Data
-- Run this AFTER the schema setup (docs/supabase_schema.sql)

-- Clear existing data (optional - remove if you want to keep existing data)
DELETE FROM messages;
DELETE FROM conversations;
DELETE FROM insights;
DELETE FROM emails;
-- Don't delete users as it might have the default user

-- Insert sample conversations
INSERT INTO conversations (id, user_id, title, last_message_at, created_at) VALUES 
('550e8400-e29b-41d4-a716-446655440001', '0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'Email Lead Prioritization', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '2 days'),
('550e8400-e29b-41d4-a716-446655440002', '0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'Q4 Pipeline Review Strategy', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '1 day'),
('550e8400-e29b-41d4-a716-446655440003', '0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'Client Follow-up Automation', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '12 hours'),
('550e8400-e29b-41d4-a716-446655440004', '0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'Competitive Analysis Brief', NOW() - INTERVAL '1 day', NOW() - INTERVAL '3 days'),
('550e8400-e29b-41d4-a716-446655440005', '0fd1c464-815f-40c4-ace8-bd8a69c242d2', 'Proposal Template Generator', NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 days');

-- Insert sample messages for conversations
INSERT INTO messages (conversation_id, role, content, created_at) VALUES 
-- Email Lead Prioritization conversation
('550e8400-e29b-41d4-a716-446655440001', 'user', 'Help me prioritize the leads from my recent emails', NOW() - INTERVAL '2 days'),
('550e8400-e29b-41d4-a716-446655440001', 'assistant', 'I''ll analyze your recent emails to identify and prioritize leads. Let me check your inbox for potential opportunities.', NOW() - INTERVAL '2 days' + INTERVAL '1 minute'),
('550e8400-e29b-41d4-a716-446655440001', 'user', 'Focus on the ones with highest revenue potential', NOW() - INTERVAL '1 hour' + INTERVAL '30 minutes'),
('550e8400-e29b-41d4-a716-446655440001', 'assistant', 'Based on your emails, I''ve identified 3 high-priority leads: TechCorp ($150K+ potential), MarketingPro ($30K annual), and InnovateTech (partnership opportunity). TechCorp should be your top priority.', NOW() - INTERVAL '1 hour'),

-- Q4 Pipeline Review conversation
('550e8400-e29b-41d4-a716-446655440002', 'user', 'I need to prepare a Q4 pipeline review. What should I focus on?', NOW() - INTERVAL '1 day'),
('550e8400-e29b-41d4-a716-446655440002', 'assistant', 'For your Q4 pipeline review, I recommend focusing on: 1) Deal velocity analysis, 2) Win/loss ratios by source, 3) Revenue forecasting accuracy, 4) Key account health scores. Would you like me to analyze your current pipeline data?', NOW() - INTERVAL '1 day' + INTERVAL '2 minutes'),
('550e8400-e29b-41d4-a716-446655440002', 'user', 'Yes, and include recommendations for Q1 strategy', NOW() - INTERVAL '3 hours' + INTERVAL '15 minutes'),
('550e8400-e29b-41d4-a716-446655440002', 'assistant', 'I''ve analyzed your pipeline. Key findings: 73% of deals are in mid-stage, average deal size increased 15% vs Q3. For Q1, I recommend focusing on enterprise accounts and improving follow-up cadence for stalled deals.', NOW() - INTERVAL '3 hours'),

-- Client Follow-up Automation conversation
('550e8400-e29b-41d4-a716-446655440003', 'user', 'Can you help me set up automated follow-ups for my clients?', NOW() - INTERVAL '12 hours'),
('550e8400-e29b-41d4-a716-446655440003', 'assistant', 'I''ll help you create an automated follow-up system. Based on your email patterns, I suggest: 1) Initial response within 2 hours, 2) Follow-up after 3 days if no response, 3) Weekly check-ins for active deals. What type of clients should we prioritize?', NOW() - INTERVAL '12 hours' + INTERVAL '3 minutes'),
('550e8400-e29b-41d4-a716-446655440003', 'user', 'Focus on high-value prospects and existing clients with renewal dates coming up', NOW() - INTERVAL '6 hours' + INTERVAL '20 minutes'),
('550e8400-e29b-41d4-a716-446655440003', 'assistant', 'Perfect! I''ve created follow-up templates for high-value prospects (>$50K) and renewal reminders 90/60/30 days before expiration. The system will track engagement and adjust frequency based on response rates.', NOW() - INTERVAL '6 hours'),

-- Competitive Analysis conversation
('550e8400-e29b-41d4-a716-446655440004', 'user', 'I need a competitive analysis for our main competitors', NOW() - INTERVAL '3 days'),
('550e8400-e29b-41d4-a716-446655440004', 'assistant', 'I''ll create a comprehensive competitive analysis. Who are your main competitors, and what specific areas should I focus on - pricing, features, market positioning, or customer feedback?', NOW() - INTERVAL '3 days' + INTERVAL '1 minute'),
('550e8400-e29b-41d4-a716-446655440004', 'user', 'Focus on pricing and feature comparison for SaaS competitors', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes'),
('550e8400-e29b-41d4-a716-446655440004', 'assistant', 'I''ve compiled a detailed analysis of 5 key SaaS competitors. Key insights: You''re priced 15% below market average, have unique AI features they lack, but missing mobile app functionality. Full report includes pricing matrix and feature gap analysis.', NOW() - INTERVAL '1 day'),

-- Proposal Template conversation
('550e8400-e29b-41d4-a716-446655440005', 'user', 'Help me create a proposal template that I can reuse', NOW() - INTERVAL '4 days'),
('550e8400-e29b-41d4-a716-446655440005', 'assistant', 'I''ll create a comprehensive proposal template for you. What industry/service type should this template focus on, and do you have any specific sections or requirements you always include?', NOW() - INTERVAL '4 days' + INTERVAL '2 minutes'),
('550e8400-e29b-41d4-a716-446655440005', 'user', 'Software consulting services, include ROI calculations and implementation timeline', NOW() - INTERVAL '2 days' + INTERVAL '5 minutes'),
('550e8400-e29b-41d4-a716-446655440005', 'assistant', 'I''ve created a professional proposal template with: Executive Summary, Scope of Work, ROI Calculator, Implementation Timeline, Pricing Structure, and Terms. The template includes dynamic fields you can customize for each client. Would you like me to walk through each section?', NOW() - INTERVAL '2 days');

-- Insert sample emails for testing
INSERT INTO emails (user_id, gmail_id, thread_id, subject, sender, recipient, body, snippet, received_at, is_read, processed_for_insights) VALUES 
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    'gmail_msg_001',
    'gmail_thread_001',
    'New Partnership Opportunity - TechCorp',
    'john.smith@techcorp.com',
    'user@example.com',
    'Hi there,

I hope this email finds you well. My name is John Smith, and I''m the Business Development Manager at TechCorp, a leading software solutions company.

We''ve been following your company''s growth and are impressed with your recent achievements. I believe there could be a great partnership opportunity between our organizations.

TechCorp specializes in enterprise software solutions that could complement your existing services. We''ve helped companies like yours increase their operational efficiency by 40% on average.

I''d love to schedule a 30-minute call next week to discuss how we might work together. Are you available Tuesday or Wednesday afternoon?

Looking forward to hearing from you.

Best regards,
John Smith
Business Development Manager
TechCorp Solutions
Phone: (555) 123-4567
Email: john.smith@techcorp.com',
    'New partnership opportunity from TechCorp - enterprise software solutions',
    NOW() - INTERVAL '2 hours',
    false,
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    'gmail_msg_002',
    'gmail_thread_002',
    'URGENT: Client Meeting Tomorrow - Need Proposal',
    'sarah.johnson@clientcompany.com',
    'user@example.com',
    'Hi,

I hope you''re doing well. I need to follow up on our conversation from last week about the Q4 project proposal.

Our executive team has moved up the timeline, and we now need the proposal by tomorrow morning at 9 AM for our board meeting. This is quite urgent as the decision will be made in that meeting.

Could you please prioritize the following action items:
1. Finalize the pricing structure we discussed
2. Include the timeline for Phase 1 implementation
3. Add the team member profiles we talked about
4. Prepare the ROI projections

I know this is short notice, but this project is critical for both our companies. The budget has been approved for $150,000 as we discussed.

Please confirm you can deliver this by tomorrow morning.

Thanks,
Sarah Johnson
Project Manager
Client Company Inc.
sarah.johnson@clientcompany.com
(555) 987-6543',
    'URGENT: Need proposal by tomorrow morning for $150K project',
    NOW() - INTERVAL '4 hours',
    false,
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    'gmail_msg_003',
    'gmail_thread_003',
    'Follow-up: Marketing Automation Demo',
    'mike.wilson@marketingpro.com',
    'user@example.com',
    'Hello,

Thank you for attending our marketing automation demo last Friday. It was great meeting you and learning about your current marketing challenges.

As discussed, our platform could help you:
- Automate your email campaigns (saving 15+ hours per week)
- Improve lead scoring and qualification
- Integrate with your existing CRM system
- Provide detailed analytics and reporting

I''ve prepared a custom proposal based on your requirements. The package includes:
- Marketing Automation Platform (up to 10,000 contacts)
- CRM Integration
- 3 months of onboarding support
- Training for your team

Total investment: $2,500/month (20% discount for annual payment)

I''d like to schedule a follow-up call this week to go through the proposal in detail and answer any questions you might have.

Are you available Thursday at 2 PM or Friday at 10 AM?

Best regards,
Mike Wilson
Sales Director
MarketingPro Solutions
mike.wilson@marketingpro.com
Direct: (555) 456-7890',
    'Follow-up on marketing automation demo - $2,500/month proposal',
    NOW() - INTERVAL '1 day',
    false,
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    'gmail_msg_004',
    'gmail_thread_004',
    'Introduction: Potential Collaboration',
    'lisa.chen@innovatetech.com',
    'user@example.com',
    'Dear Sales Professional,

I was referred to you by David Rodriguez from NetworkCorp. He mentioned that you might be interested in exploring new technology partnerships.

I''m Lisa Chen, VP of Partnerships at InnovateTech. We develop AI-powered analytics tools that help sales teams increase their conversion rates by an average of 35%.

Our solution includes:
- Real-time lead scoring
- Predictive analytics for deal closure
- Automated follow-up recommendations
- Integration with major CRM platforms

We''re currently looking for strategic partners who can help us reach mid-market companies. Based on your client base, I think there could be a great fit.

Would you be interested in a brief 20-minute call to explore potential collaboration opportunities? I''m available next week and can work around your schedule.

Looking forward to connecting!

Best,
Lisa Chen
VP of Partnerships
InnovateTech Solutions
lisa.chen@innovatetech.com
(555) 234-5678',
    'Partnership opportunity from InnovateTech - AI-powered analytics tools',
    NOW() - INTERVAL '6 hours',
    false,
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    'gmail_msg_005',
    'gmail_thread_005',
    'Action Required: Contract Review Deadline Today',
    'legal@bigclient.com',
    'user@example.com',
    'URGENT - ACTION REQUIRED

Dear Team,

This is a reminder that the contract review for Project Phoenix must be completed and returned by 5 PM TODAY.

Outstanding items that need immediate attention:
1. Review and approve Section 4.2 (Payment Terms)
2. Confirm the delivery milestones in Appendix B
3. Sign and return the amended contract
4. Provide updated insurance certificates

The client is waiting for these documents to proceed with the $75,000 project kickoff scheduled for Monday.

Please prioritize this and confirm completion by end of day.

Best regards,
Legal Department
BigClient Corp
legal@bigclient.com',
    'URGENT: Contract review deadline today for $75K project',
    NOW() - INTERVAL '8 hours',
    false,
    false
);

-- Insert sample insights based on the emails
INSERT INTO insights (user_id, email_id, type, content, is_read) VALUES 
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    (SELECT id FROM emails WHERE gmail_id = 'gmail_msg_001'),
    'new_lead',
    '{
        "contact_name": "John Smith",
        "company_name": "TechCorp Solutions",
        "email": "john.smith@techcorp.com",
        "phone": "(555) 123-4567",
        "lead_score": 85,
        "summary": "Business Development Manager interested in partnership opportunity. Company specializes in enterprise software solutions with proven 40% efficiency improvements.",
        "next_steps": "Schedule 30-minute call for Tuesday or Wednesday afternoon",
        "estimated_value": "$150000+",
        "priority": "high"
    }',
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    (SELECT id FROM emails WHERE gmail_id = 'gmail_msg_002'),
    'urgent_followup',
    '{
        "contact_name": "Sarah Johnson",
        "company_name": "Client Company Inc",
        "reason_for_urgency": "Proposal needed by tomorrow 9 AM for board meeting decision",
        "urgency_score": 10,
        "deadline": "tomorrow 9:00 AM",
        "project_value": "$150000",
        "action_required": "Deliver complete proposal with pricing, timeline, team profiles, and ROI projections"
    }',
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    (SELECT id FROM emails WHERE gmail_id = 'gmail_msg_002'),
    'action_item',
    '{
        "task_description": "Prepare Q4 project proposal for Client Company Inc board meeting",
        "priority_level": "high",
        "due_date": "tomorrow",
        "contact_name": "Sarah Johnson",
        "estimated_time": "4-6 hours",
        "requirements": [
            "Finalize pricing structure",
            "Include Phase 1 implementation timeline", 
            "Add team member profiles",
            "Prepare ROI projections"
        ]
    }',
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    (SELECT id FROM emails WHERE gmail_id = 'gmail_msg_003'),
    'new_lead',
    '{
        "contact_name": "Mike Wilson",
        "company_name": "MarketingPro Solutions",
        "email": "mike.wilson@marketingpro.com",
        "phone": "(555) 456-7890",
        "lead_score": 75,
        "summary": "Sales Director following up on marketing automation demo. Prepared custom proposal for $2,500/month platform.",
        "next_steps": "Schedule follow-up call for Thursday 2 PM or Friday 10 AM",
        "estimated_value": "$30000",
        "priority": "medium"
    }',
    false
),
(
    '0fd1c464-815f-40c4-ace8-bd8a69c242d2',
    (SELECT id FROM emails WHERE gmail_id = 'gmail_msg_005'),
    'urgent_followup',
    '{
        "contact_name": "Legal Department",
        "company_name": "BigClient Corp",
        "reason_for_urgency": "Contract review deadline today at 5 PM for Project Phoenix",
        "urgency_score": 9,
        "deadline": "today 5:00 PM",
        "project_value": "$75000",
        "action_required": "Complete contract review, approve payment terms, confirm milestones, sign and return"
    }',
    false
);

-- Update conversation last_message_at to match latest messages
UPDATE conversations SET last_message_at = (
    SELECT MAX(created_at) FROM messages WHERE conversation_id = conversations.id
) WHERE id IN (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440003',
    '550e8400-e29b-41d4-a716-446655440004',
    '550e8400-e29b-41d4-a716-446655440005'
);

-- Sample data insertion complete
SELECT 'Sample data inserted successfully!' as status,
       (SELECT COUNT(*) FROM conversations) as conversations_count,
       (SELECT COUNT(*) FROM messages) as messages_count,
       (SELECT COUNT(*) FROM emails) as emails_count,
       (SELECT COUNT(*) FROM insights) as insights_count; 