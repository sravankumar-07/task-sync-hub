# Database Setup Guide

## Quick Setup (5 minutes)

### Step 1: Install PostgreSQL

1. Download from: https://www.postgresql.org/download/windows/
2. Run the installer
3. **Remember your postgres password!** (you'll need this)
4. Use default port: **5432**

### Step 2: Create Database

#### Option A: Using pgAdmin (GUI - Easier)

1. Open **pgAdmin 4** (installed with PostgreSQL)
2. Enter your postgres password
3. Right-click **"Databases"** → **"Create"** → **"Database"**
4. Name: `task_sync_hub`
5. Click **"Save"**

#### Option B: Using Command Line

```bash
# Open Command Prompt or PowerShell
psql -U postgres

# Enter your password when prompted
# Then run:
CREATE DATABASE task_sync_hub;

# Verify it was created:
\l

# Exit:
\q
```

### Step 3: Run Setup Script

#### Option A: Using pgAdmin (Recommended)

1. In pgAdmin, expand **"Databases"** → **"task_sync_hub"**
2. Click **"Query Tool"** (icon at top)
3. Open the file: `task-sync-hub/database/setup.sql`
4. Click **"Execute"** (▶️ button)
5. You should see: "Database setup complete!"

#### Option B: Using Command Line

```bash
# Navigate to database folder
cd task-sync-hub/database

# Run the setup script
psql -U postgres -d task_sync_hub -f setup.sql

# Enter your password when prompted
```

### Step 4: Verify Setup

Run these queries in pgAdmin Query Tool:

```sql
-- Check all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Should show:
-- tasks_master
-- task_mappings
-- sync_events
-- retry_queue
```

---

## Connection Details

Save these for N8N and Flask backend:

```
Host: localhost
Port: 5432
Database: task_sync_hub
User: postgres
Password: [your password]
```

---

## Test the Database

### Insert a Test Task

```sql
INSERT INTO tasks_master (title, description, status, priority, platform_source, loop_token)
VALUES (
    'My First Task',
    'Testing the database',
    'To Do',
    'High',
    'web',
    gen_random_uuid()
);
```

### Query the Test Task

```sql
SELECT * FROM tasks_master;
```

You should see your test task!

---

## Troubleshooting

### Can't Connect to PostgreSQL

**Problem**: psql command not found

**Solution**:
1. Add PostgreSQL to PATH:
   - Default location: `C:\Program Files\PostgreSQL\14\bin`
2. Or use full path:
   ```bash
   "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres
   ```

### Password Authentication Failed

**Problem**: Wrong password

**Solution**:
1. Reset password in pgAdmin:
   - Right-click **"postgres"** user
   - Select **"Properties"**
   - Go to **"Definition"** tab
   - Enter new password
2. Or reinstall PostgreSQL

### Database Already Exists

**Problem**: Database name conflict

**Solution**:
```sql
-- Drop existing database (WARNING: deletes all data!)
DROP DATABASE task_sync_hub;

-- Create fresh database
CREATE DATABASE task_sync_hub;
```

---

## Next Steps

After database is set up:

1. ✅ Update Flask backend `.env` with database credentials
2. ✅ Configure N8N with database connection
3. ✅ Test backend API endpoints
4. ✅ Create N8N workflows

---

## Database Schema Overview

### tables_master
- Stores all tasks with unique loop_token
- Auto-updates `updated_at` timestamp
- Primary source of truth

### task_mappings
- Links tasks to external platform IDs
- Tracks which platforms have which tasks
- Used to determine sync targets

### sync_events
- Audit log of all sync operations
- Tracks success/failure
- Used for monitoring and debugging

### retry_queue
- Stores failed sync operations
- Automatic retry with exponential backoff
- Max 3 retries by default

---

## Maintenance

### View Recent Activity

```sql
-- Recent tasks
SELECT * FROM tasks_master ORDER BY created_at DESC LIMIT 10;

-- Recent sync events
SELECT * FROM sync_events ORDER BY created_at DESC LIMIT 10;

-- Failed syncs
SELECT * FROM sync_events WHERE status = 'failed' ORDER BY created_at DESC;

-- Pending retries
SELECT * FROM retry_queue ORDER BY next_retry_at;
```

### Clean Up Old Data

```sql
-- Delete sync events older than 30 days
DELETE FROM sync_events WHERE created_at < NOW() - INTERVAL '30 days';

-- Delete completed retry queue entries
DELETE FROM retry_queue WHERE retry_count >= max_retries;
```

---

## Backup & Restore

### Backup Database

```bash
pg_dump -U postgres task_sync_hub > backup.sql
```

### Restore Database

```bash
psql -U postgres task_sync_hub < backup.sql
```

---

## Ready for Next Step!

Once your database is set up, you're ready to:
1. Configure Flask backend
2. Set up N8N workflows
3. Start syncing tasks!
