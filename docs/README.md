# Sales Insights Agent Documentation

This directory contains comprehensive documentation for the Sales Insights Agent project, organized according to a structured documentation pattern for maximum clarity and maintainability.

## Core Files (Required Reading)

These files form the foundation of project understanding and should be read in order:

### 1. `projectbrief.md` - Project Foundation
- **Purpose**: Defines core requirements, goals, and project scope
- **When to read**: First - before any development work
- **Contains**: Mission, success criteria, technology constraints, risk considerations

### 2. `productContext.md` - Product Vision
- **Purpose**: Explains why this project exists and how it should work
- **When to read**: Second - to understand user needs and market fit
- **Contains**: Problem definition, user personas, product principles, competitive differentiation

### 3. `activeContext.md` - Current State
- **Purpose**: Current work focus, recent changes, and next steps
- **When to read**: Before starting any new work
- **Contains**: Sprint objectives, recent fixes, active decisions, project insights

### 4. `systemPatterns.md` - Technical Architecture
- **Purpose**: System architecture, design patterns, and component relationships
- **When to read**: Before making technical decisions or architectural changes
- **Contains**: Architecture patterns, technical decisions, design patterns, security patterns

### 5. `techContext.md` - Technology Stack
- **Purpose**: Technologies used, development setup, and technical constraints
- **When to read**: For development setup and understanding technical choices
- **Contains**: Tech stack, development workflow, dependencies, tool usage patterns

### 6. `progress.md` - Project Status
- **Purpose**: What works, what's left to build, current status, and known issues
- **When to read**: For project status updates and planning
- **Contains**: Working features, roadmap, current metrics, known issues

## Additional Context (memory-bank/)

The `memory-bank/` directory contains detailed technical specifications, feature documentation, and historical context:

### Technical Specifications
- `TechSpec_LLM_GeminiAPI.md` - Gemini AI integration details
- `TechSpec_UI_AssistantUI.md` - Frontend UI specifications
- `TechSpec_Data_Supabase.md` - Database architecture
- `TechSpec_Gmail_MCP.md` - Gmail integration specifications

### Feature Documentation
- `Feature_ActionItemExtraction.md` - Action item extraction feature
- `Feature_NewLeadIdentification.md` - Lead identification feature
- `Feature_UrgentFollowupDetection.md` - Urgent follow-up detection
- `Feature_EmailSummarization.md` - Email summarization feature

### Setup & Deployment
- `DATABASE_SCHEMA.md` - Complete database schema documentation
- `GMAIL_SETUP.md` - Gmail API setup instructions
- `Environment_And_Deployment.md` - Deployment procedures

### Architecture & Integration
- `FRONTEND_ARCHITECTURE.md` - Detailed frontend architecture
- `SystemArchitectureOverview.md` - Comprehensive system overview
- `Frontend_Integration_Action_Plan.md` - Integration specifications
- `DataFlow_Verification_Summary.md` - Data flow analysis

### Historical Context
- `FIXES_COMPLETED.md` - Record of critical fixes and improvements
- `DevelopmentRoadmap_Phase1_Tasks.md` - Phase 1 development tasks

## Quick Start Guide

### For New Team Members
1. Read `projectbrief.md` to understand the project mission
2. Read `productContext.md` to understand user needs
3. Read `activeContext.md` to understand current priorities
4. Set up development environment using `techContext.md`
5. Check `progress.md` for current status and known issues

### For Development Setup
1. Follow the setup instructions in `techContext.md`
2. Review database setup in `memory-bank/DATABASE_SCHEMA.md`
3. Configure Gmail integration using `memory-bank/GMAIL_SETUP.md`
4. Check system architecture in `systemPatterns.md`

### For Feature Development
1. Check current priorities in `activeContext.md`
2. Review relevant feature specs in `memory-bank/Feature_*.md`
3. Understand system patterns in `systemPatterns.md`
4. Follow development workflow in `techContext.md`

## Database & Sample Data

### Essential Database Files
- **`supabase_schema.sql`** - Complete database schema (run this first)
- **`sample_data.sql`** - Sample data for testing (optional)

### Setup Instructions
1. **Database**: Copy `supabase_schema.sql` into Supabase SQL Editor and execute
2. **Sample Data**: Optionally run `sample_data.sql` for test data
3. **Gmail Setup**: Follow `memory-bank/GMAIL_SETUP.md` for email integration

## Documentation Maintenance

### When to Update Core Files
- **projectbrief.md**: When project scope or requirements change
- **productContext.md**: When user needs or market positioning changes
- **activeContext.md**: Weekly or after major milestones
- **systemPatterns.md**: When architecture or design patterns change
- **techContext.md**: When technology stack or setup changes
- **progress.md**: Weekly or after significant progress

### Documentation Principles
1. **Core files first**: Always update core files before memory-bank files
2. **Single source of truth**: Each piece of information should live in one place
3. **Context over detail**: Core files provide context, memory-bank provides detail
4. **Current over historical**: Keep core files current, move outdated info to memory-bank
5. **Actionable information**: Focus on what developers need to know to be effective

## Support

For questions about:
- **Project goals and scope**: See `projectbrief.md`
- **User needs and features**: See `productContext.md`
- **Current work and priorities**: See `activeContext.md`
- **Technical architecture**: See `systemPatterns.md`
- **Development setup**: See `techContext.md`
- **Project status**: See `progress.md`
- **Detailed specifications**: Check `memory-bank/` directory

For setup issues or technical problems, refer to the main project README.md in the root directory.