# N8N Workflows Setup Guide

## Overview

This directory contains three N8N workflows for Task Sync Hub:

1. **Task Synchronization Workflow** - Syncs tasks to all connected platforms
2. **Platform Webhook Handler** - Prevents infinite sync loops
3. **Retry Processing Workflow** - Automatically retries failed syncs

## Prerequisites

Before setting up N8N workflows, ensure you have:

- ✅ N8N Cloud account or self-hosted N8N instance
- ✅ PostgreSQL database running with Task Sync Hub schema
- ✅ API keys for platforms you want to connect:
  - Notion API key + Database ID
  - Trello API key + Token + List ID
  - Asana Access Token + Project ID
  - ClickUp API Token + List ID

---

## Setup Instructions

### Step 1: Create N8N Account

1. Go to [n8n.cloud](https://n8n.cloud) or install self-hosted N8N
2. Create an account and log in
3. Note your N8N instance URL (e.g., `https://your-instance.app.n8n.cloud`)

### Step 2: Configure Environment Variables

In N8N, go to **Settings → Environment Variables** and add:

```
# Database Connection
DB_HOST=your-database-host
DB_PORT=5432
DB_NAME=task_sync_hub
DB_USER=postgres
DB_PASSWORD=your_password

# Notion Configuration
NOTION_API_KEY=secret_abc123
NOTION_DATABASE_ID=abc123def456

# Trello Configuration
TRELLO_API_KEY=abc123
TRELLO_TOKEN=def456
TRELLO_LIST_ID=xyz789

# Asana Configuration
ASANA_ACCESS_TOKEN=0/abc123def456
ASANA_PROJECT_ID=123456789

# ClickUp Configuration
CLICKUP_API_TOKEN=pk_abc123
CLICKUP_LIST_ID=123456789

# N8N Webhook URL (your N8N instance URL)
N8N_WEBHOOK_URL=https://your-instance.app.n8n.cloud
```

### Step 3: Import Workflows

1. In N8N, click **Workflows** in the sidebar
2. Click **Import from File**
3. Import each workflow file:
   - `workflow-1-task-sync.json`
   - `workflow-2-loop-prevention.json`
   - `workflow-3-retry-processing.json`

### Step 4: Configure PostgreSQL Credentials

For each workflow:

1. Open the workflow
2. Find PostgreSQL nodes (they will show a warning)
3. Click on each PostgreSQL node
4. Click **Create New Credential**
5. Enter your database connection details:
   - Host: `{{$env.DB_HOST}}`
   - Database: `{{$env.DB_NAME}}`
   - User: `{{$env.DB_USER}}`
   - Password: `{{$env.DB_PASSWORD}}`
   - Port: `{{$env.DB_PORT}}`
   - SSL: Enable if required

### Step 5: Get Webhook URLs

#### Workflow 1: Task Synchronization
1. Open **Task Synchronization Workflow**
2. Click on the **Webhook** node (first node)
3. Copy the **Production URL** (e.g., `https://your-instance.app.n8n.cloud/webhook/task-sync`)
4. Save this URL - you'll need it for the Flask backend

#### Workflow 2: Platform Webhook Handler
1. Open **Platform Webhook Handler Workflow**
2. Click on the **Webhook** node
3. Copy the **Production URL** (e.g., `https://your-instance.app.n8n.cloud/webhook/platform-update`)
4. Save this URL - you'll configure platform webhooks to point here

### Step 6: Activate Workflows

1. Open each workflow
2. Click the **Active** toggle in the top-right corner
3. Verify the status shows "Active"

### Step 7: Update Flask Backend

In your Flask backend `.env` file, add:

```
N8N_WEBHOOK_URL=https://your-instance.app.n8n.cloud/webhook/task-sync
```

This tells the backend where to send task creation events.

### Step 8: Configure Platform Webhooks (Optional)

To enable bidirectional sync, configure webhooks in each platform:

#### Notion
1. Go to your Notion integration settings
2. Add webhook URL: `https://your-instance.app.n8n.cloud/webhook/platform-update`
3. Subscribe to page update events

#### Trello
1. Go to Trello Power-Ups settings
2. Add webhook URL: `https://your-instance.app.n8n.cloud/webhook/platform-update`
3. Subscribe to card update events

#### Asana
1. Go to Asana App settings
2. Add webhook URL: `https://your-instance.app.n8n.cloud/webhook/platform-update`
3. Subscribe to task update events

#### ClickUp
1. Go to ClickUp Webhooks settings
2. Add webhook URL: `https://your-instance.app.n8n.cloud/webhook/platform-update`
3. Subscribe to task update events

---

## Workflow Details

### Workflow 1: Task Synchronization

**Trigger**: Webhook from Flask backend when a task is created

**What it does**:
1. Receives task data with loop_token from backend
2. Queries database for connected platforms
3. For each connected platform (except source):
   - Creates task on that platform
   - Includes loop_token in task metadata
   - Saves mapping to database
   - Logs sync event
4. If sync fails, adds to retry queue

**Testing**:
1. Create a task in the frontend
2. Check N8N execution log
3. Verify task appears in connected platforms
4. Check `task_mappings` table in database

### Workflow 2: Platform Webhook Handler (Loop Prevention)

**Trigger**: Webhook from external platforms (Notion, Trello, Asana, ClickUp)

**What it does**:
1. Receives task update from platform
2. Extracts loop_token from task metadata
3. Checks if loop_token exists in database
4. If exists: **Skips processing** (loop detected)
5. If not exists: Creates new task and triggers sync

**Testing**:
1. Manually create a task in Notion/Trello/Asana/ClickUp
2. Check N8N execution log
3. Verify task is created in Task Sync Hub
4. Verify task syncs to other platforms
5. Verify no infinite loop occurs

### Workflow 3: Retry Processing

**Trigger**: Schedule (every 5 minutes)

**What it does**:
1. Queries `retry_queue` for failed syncs
2. For each entry:
   - Checks if retry_count < max_retries
   - Attempts sync again
   - If success: Removes from queue
   - If failure: Increments retry_count with exponential backoff
   - If max retries exceeded: Removes from queue and logs failure

**Testing**:
1. Simulate a failed sync (disconnect a platform)
2. Check `retry_queue` table
3. Wait 5 minutes
4. Check N8N execution log
5. Verify retry attempt was made

---

## Troubleshooting

### Workflow Not Triggering

**Problem**: Webhook doesn't trigger workflow

**Solutions**:
- Verify workflow is **Active**
- Check webhook URL is correct in backend
- Test webhook with curl:
  ```bash
  curl -X POST https://your-instance.app.n8n.cloud/webhook/task-sync \
    -H "Content-Type: application/json" \
    -d '{"id":"test","title":"Test Task","loop_token":"abc-123"}'
  ```

### Database Connection Error

**Problem**: PostgreSQL nodes show connection error

**Solutions**:
- Verify database credentials in N8N
- Check database is accessible from N8N instance
- Verify SSL settings match your database configuration
- Test connection with psql:
  ```bash
  psql -h your-host -U postgres -d task_sync_hub
  ```

### Platform API Errors

**Problem**: HTTP Request nodes fail with 401/403 errors

**Solutions**:
- Verify API keys are correct in environment variables
- Check API key permissions in platform settings
- Verify API key hasn't expired
- Check platform API rate limits

### Loop Detection Not Working

**Problem**: Infinite sync loops occur

**Solutions**:
- Verify loop_token is being saved in platform metadata
- Check Platform Webhook Handler workflow is active
- Verify webhook is configured in platform settings
- Check database query in loop detection node

### Retry Queue Not Processing

**Problem**: Failed syncs not retrying

**Solutions**:
- Verify Retry Processing workflow is active
- Check schedule trigger is configured correctly
- Verify `retry_queue` table has entries
- Check N8N execution history for errors

---

## Monitoring

### Check Workflow Executions

1. Go to **Executions** in N8N sidebar
2. Filter by workflow name
3. Click on execution to see detailed logs
4. Check for errors in red nodes

### Check Database Tables

```sql
-- Check sync events
SELECT * FROM sync_events ORDER BY created_at DESC LIMIT 10;

-- Check retry queue
SELECT * FROM retry_queue ORDER BY created_at DESC;

-- Check task mappings
SELECT * FROM task_mappings ORDER BY created_at DESC LIMIT 10;
```

### Monitor Logs

- N8N execution logs show detailed workflow execution
- Flask backend logs show webhook triggers
- Platform API logs show external API calls

---

## Performance Optimization

### Reduce API Calls

- Only sync to platforms that have active connections
- Use batch operations when possible
- Implement rate limiting for platform APIs

### Optimize Database Queries

- Ensure indexes exist on frequently queried columns
- Use connection pooling for database connections
- Monitor query performance with EXPLAIN

### Scale N8N

- Use N8N Cloud for automatic scaling
- For self-hosted: Increase worker processes
- Consider queue-based processing for high volume

---

## Security Best Practices

1. **Never commit API keys** - Use environment variables only
2. **Use HTTPS** - All webhooks must use HTTPS in production
3. **Validate webhooks** - Verify platform signatures when possible
4. **Rotate API keys** - Regularly rotate platform API keys
5. **Monitor access** - Review N8N execution logs regularly
6. **Limit permissions** - Use minimum required API permissions

---

## Next Steps

After setting up N8N workflows:

1. ✅ Test task creation from frontend
2. ✅ Verify tasks sync to platforms
3. ✅ Test loop prevention
4. ✅ Monitor retry queue
5. ✅ Configure platform webhooks for bidirectional sync
6. ✅ Set up monitoring and alerts
7. ✅ Document any custom configurations

---

## Support

For issues with:
- **N8N**: Check [N8N Documentation](https://docs.n8n.io)
- **Platform APIs**: Check platform-specific API documentation
- **Task Sync Hub**: Review backend logs and database tables

---

## Workflow Files

- `workflow-1-task-sync.json` - Task Synchronization Workflow
- `workflow-2-loop-prevention.json` - Platform Webhook Handler
- `workflow-3-retry-processing.json` - Retry Processing Workflow
- `workflow-config-template.json` - Environment variables template
