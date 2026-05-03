-- ============================================================
-- Task Sync Hub Database Setup Script
-- Purpose: Create all tables, indexes, and triggers
-- Run this after installing PostgreSQL
-- ============================================================

-- Create database (run this first in psql or pgAdmin)
-- CREATE DATABASE task_sync_hub;

-- Connect to the database
-- \c task_sync_hub

-- ============================================================
-- TABLE 1: tasks_master
-- Purpose: Stores canonical representation of all tasks
-- ============================================================

CREATE TABLE IF NOT EXISTS tasks_master (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50),
    priority VARCHAR(50),
    due_date TIMESTAMP,
    platform_source VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    loop_token UUID NOT NULL UNIQUE
);

-- Performance indexes for tasks_master
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks_master(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_loop_token ON tasks_master(loop_token);

-- Auto-update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tasks_master_updated_at 
    BEFORE UPDATE ON tasks_master
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE 2: task_mappings
-- Purpose: Links canonical tasks to external platform task IDs
-- ============================================================

CREATE TABLE IF NOT EXISTS task_mappings (
    id SERIAL PRIMARY KEY,
    canonical_task_id UUID NOT NULL REFERENCES tasks_master(id) ON DELETE CASCADE,
    platform_name VARCHAR(50) NOT NULL CHECK (platform_name IN ('notion', 'trello', 'asana', 'clickup')),
    external_task_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(canonical_task_id, platform_name, external_task_id)
);

-- Performance indexes for task_mappings
CREATE INDEX IF NOT EXISTS idx_mappings_canonical_id ON task_mappings(canonical_task_id);
CREATE INDEX IF NOT EXISTS idx_mappings_platform ON task_mappings(platform_name);

-- ============================================================
-- TABLE 3: sync_events
-- Purpose: Audit log of all synchronization operations
-- ============================================================

CREATE TABLE IF NOT EXISTS sync_events (
    id SERIAL PRIMARY KEY,
    canonical_task_id UUID REFERENCES tasks_master(id) ON DELETE NO ACTION,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('create', 'update', 'delete')),
    source_platform VARCHAR(50),
    target_platform VARCHAR(50),
    status VARCHAR(50) NOT NULL CHECK (status IN ('success', 'failed', 'pending')),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Performance indexes for sync_events
CREATE INDEX IF NOT EXISTS idx_events_created_at ON sync_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_canonical_id ON sync_events(canonical_task_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON sync_events(status);

-- ============================================================
-- TABLE 4: retry_queue
-- Purpose: Manages automatic retry of failed synchronization operations
-- ============================================================

CREATE TABLE IF NOT EXISTS retry_queue (
    id SERIAL PRIMARY KEY,
    canonical_task_id UUID NOT NULL REFERENCES tasks_master(id) ON DELETE CASCADE,
    target_platform VARCHAR(50) NOT NULL,
    operation_type VARCHAR(50) NOT NULL CHECK (operation_type IN ('create', 'update', 'delete')),
    payload JSONB NOT NULL,
    retry_count INTEGER DEFAULT 0 CHECK (retry_count >= 0),
    max_retries INTEGER DEFAULT 3 CHECK (max_retries > 0),
    next_retry_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_attempted_at TIMESTAMP
);

-- Performance indexes for retry_queue
CREATE INDEX IF NOT EXISTS idx_retry_next_retry_at ON retry_queue(next_retry_at);
CREATE INDEX IF NOT EXISTS idx_retry_canonical_id ON retry_queue(canonical_task_id);

-- ============================================================
-- VERIFICATION QUERIES
-- Run these to verify tables were created successfully
-- ============================================================

-- List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Count rows in each table (should all be 0 initially)
SELECT 'tasks_master' as table_name, COUNT(*) as row_count FROM tasks_master
UNION ALL
SELECT 'task_mappings', COUNT(*) FROM task_mappings
UNION ALL
SELECT 'sync_events', COUNT(*) FROM sync_events
UNION ALL
SELECT 'retry_queue', COUNT(*) FROM retry_queue;

-- ============================================================
-- SAMPLE DATA (Optional - for testing)
-- Uncomment to insert test data
-- ============================================================

/*
-- Insert a test task
INSERT INTO tasks_master (title, description, status, priority, platform_source, loop_token)
VALUES (
    'Test Task',
    'This is a test task for verification',
    'To Do',
    'Medium',
    'web',
    gen_random_uuid()
);

-- Verify the test task was created
SELECT * FROM tasks_master ORDER BY created_at DESC LIMIT 1;
*/

-- ============================================================
-- CLEANUP (Optional - use with caution!)
-- Uncomment to drop all tables and start fresh
-- ============================================================

/*
DROP TABLE IF EXISTS retry_queue CASCADE;
DROP TABLE IF EXISTS sync_events CASCADE;
DROP TABLE IF EXISTS task_mappings CASCADE;
DROP TABLE IF EXISTS tasks_master CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
*/

-- ============================================================
-- Setup Complete!
-- ============================================================

SELECT 'Database setup complete! All tables created successfully.' as status;
