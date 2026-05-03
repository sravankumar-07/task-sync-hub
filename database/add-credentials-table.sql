-- ============================================================
-- Add Platform Credentials Table
-- Purpose: Store encrypted API keys for platform integrations
-- ============================================================

CREATE TABLE IF NOT EXISTS platform_credentials (
    id SERIAL PRIMARY KEY,
    platform_name VARCHAR(50) NOT NULL UNIQUE CHECK (platform_name IN ('notion', 'trello', 'asana', 'clickup')),
    api_key TEXT NOT NULL,
    additional_data JSONB,  -- For storing extra info like database_id, list_id, etc.
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auto-update trigger for updated_at
CREATE TRIGGER update_platform_credentials_updated_at 
    BEFORE UPDATE ON platform_credentials
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Verify table was created
SELECT 'Platform credentials table created successfully!' as status;
