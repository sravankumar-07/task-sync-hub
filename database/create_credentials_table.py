import psycopg2
import sys
import os

# Add parent directory to path to import config
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))
from config import Config

try:
    # Connect to database
    conn = psycopg2.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        database=Config.DB_NAME,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD
    )
    
    cursor = conn.cursor()
    
    # Create platform_credentials table
    sql = """
    CREATE TABLE IF NOT EXISTS platform_credentials (
        id SERIAL PRIMARY KEY,
        platform_name VARCHAR(50) NOT NULL UNIQUE CHECK (platform_name IN ('notion', 'trello', 'asana', 'clickup')),
        api_key TEXT NOT NULL,
        additional_data JSONB,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
    
    cursor.execute(sql)
    
    # Create trigger (drop first if exists)
    trigger_sql = """
    DROP TRIGGER IF EXISTS update_platform_credentials_updated_at ON platform_credentials;
    
    CREATE TRIGGER update_platform_credentials_updated_at 
        BEFORE UPDATE ON platform_credentials
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    """
    
    cursor.execute(sql)
    cursor.execute(trigger_sql)
    conn.commit()
    
    print("✅ Platform credentials table created successfully!")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
    sys.exit(1)
