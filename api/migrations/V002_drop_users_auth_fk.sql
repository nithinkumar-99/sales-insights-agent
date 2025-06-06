-- =====================================================
-- Drop Users Auth Foreign Key Constraint
-- Migration: V002_drop_users_auth_fk.sql
-- Purpose: Quick unblock for local dev; enables createUserProfile to insert rows without first creating auth.users records.
-- =====================================================

-- Removes the FK that required users.id to exist in auth.users
ALTER TABLE IF EXISTS users
DROP CONSTRAINT IF EXISTS fk_users_auth; 