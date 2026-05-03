# N8N Quick Start Guide - Interactive Setup

Follow this guide to set up your N8N workflows in 30 minutes or less!

---

## 🚀 Quick Setup Checklist

Before you begin, make sure you have:

- [ ] N8N account (cloud or self-hosted)
- [ ] PostgreSQL database running
- [ ] At least one platform API key (Notion, Trello, Asana, or ClickUp)
- [ ] Flask backend code ready

---

## Step 1: Create N8N Account (5 minutes)

### Option A: N8N Cloud (Recommended for Beginners)

1. Go to **https://n8n.cloud**
2. Click **"Start Free"**
3. Sign up with email
4. Verify your email
5. Log in to your N8N dashboard
6. **Copy your instance URL** (e.g., `https://your-name.app.n8n.cloud`)
   - You'll need this later!

### Option B: Self-Hosted N8N

```bash
# Using Docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n

# Access at http://localhost:5678
```

---

## Step 2: Configure Database Connection (5 minutes)

### In N8N Dashboard:

1. Click **"Credentials"** in the left sidebar
2. Click **"+ Add Credential"**
3. Search for **"Postgres"**
4. Click **"Postgres"**
5. Fill in your database details:

```
Name: Task Sync Hub Database
Host: localhost (or your database host)
Database: task_sync_hub
User: postgres
Password: your_password
Port: 5432
SSL: Off (or On if required)
```

6. Click **"Test"** to verify connection
7. Click **"Save"**

✅ **Checkpoint**: You should see "Connection successful"

---

## Step 3: Get Platform API Keys (10 minutes)

### Quick Links:

- **Notion**: https://www.notion.so/my-integrations
- **Trello**: https://trello.com/power-ups/admin
- **Asana**: https://app.asana.com/0/developer-console
- **ClickUp**: https://app.clickup.com/settings/apps

### For this quick start, let's set up **Notion** (easiest):

1. Go to https://www.notion.so/my-integrations
2. Click **"+ New integration"**
3. Name it: **"Task Sync Hub"**
4. Select your workspace
5. Click **"Submit"**
6. **Copy the API key** (starts with `secret_`)
7. Create a Notion database with these columns:
   - **Title** (Title type)
   - **Status** (Select: To Do, In Progress, Done)
   - **Loop Token** (Text)
8. Share the database with your integration
9. **Copy the database ID** from the URL

✅ **Checkpoint**: You have `NOTION_API_KEY` and `NOTION_DATABASE_ID`

---

## Step 4: Create Workflow 1 - Task Sync (10 minutes)

### In N8N Dashboard:

1. Click **"Workflows"** in sidebar
2. Click **"+ Add Workflow"**
3. Name it: **"Task Sync Workflow"**

### Add Nodes:

#### Node 1: Webhook Trigger

1. Click **"Add first step"**
2. Search **"Webhook"**
3. Click **"Webhook"**
4. Configure:
   - **HTTP Method**: POST
   - **Path**: `task-sync`
   - **Respond**: Immediately
5. Click **"Execute Node"** to test
6. **IMPORTANT**: Copy the **"Production URL"**
   - Example: `https://your-name.app.n8n.cloud/webhook/task-sync`
   - Save this - you'll need it for Flask backend!

#### Node 2: Function - Extract Data

1. Click **"+"** after Webhook
2. Search **"Function"**
3. Paste this code:

```javascript
const task = $input.item.json;

return {
  json: {
    canonicalTaskId: task.id,
    title: task.title,
    description: task.description || '',
    status: task.status || 'To Do',
    priority: task.priority || 'Medium',
    platformSource: task.platform_source,
    loopToken: task.loop_token
  }
};
```

4. Click **"Execute Node"** to test

#### Node 3: PostgreSQL - Query Platforms

1. Click **"+"** after Function
2. Search **"Postgres"**
3. Select your credential
4. **Operation**: Execute Query
5. **Query**:

```sql
SELECT DISTINCT platform_name 
FROM task_mappings 
WHERE canonical_task_id = '{{$json.canonicalTaskId}}'
```

6. Click **"Execute Node"**

#### Node 4: HTTP Request - Create Notion Task

1. Click **"+"** after Postgres
2. Search **"HTTP Request"**
3. Configure:
   - **Method**: POST
   - **URL**: `https://api.notion.com/v1/pages`
   - **Authentication**: Header Auth
     - Name: `Authorization`
     - Value: `Bearer YOUR_NOTION_API_KEY` (replace with your key)
   - **Add Header**:
     - Name: `Notion-Version`
     - Value: `2022-06-28`
   - **Body Content Type**: JSON
   - **Body**:

```json
{
  "parent": {
    "database_id": "YOUR_DATABASE_ID"
  },
  "properties": {
    "Title": {
      "title": [
        {
          "text": {
            "content": "{{$json.title}}"
          }
        }
      ]
    },
    "Status": {
      "select": {
        "name": "{{$json.status}}"
      }
    },
    "Loop Token": {
      "rich_text": [
        {
          "text": {
            "content": "{{$json.loopToken}}"
          }
        }
      ]
    }
  }
}
```

4. Click **"Execute Node"** to test

#### Node 5: PostgreSQL - Insert Mapping

1. Click **"+"** after HTTP Request
2. Search **"Postgres"**
3. **Operation**: Execute Query
4. **Query**:

```sql
INSERT INTO task_mappings (canonical_task_id, platform_name, external_task_id, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  'notion',
  '{{$json.id}}',
  NOW()
)
ON CONFLICT DO NOTHING
```

5. Click **"Execute Node"**

#### Node 6: PostgreSQL - Log Success

1. Click **"+"** after previous Postgres
2. Search **"Postgres"**
3. **Operation**: Execute Query
4. **Query**:

```sql
INSERT INTO sync_events (canonical_task_id, event_type, source_platform, target_platform, status, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  'create',
  '{{$json.platformSource}}',
  'notion',
  'success',
  NOW()
)
```

5. Click **"Execute Node"**

### Activate Workflow:

1. Click **"Active"** toggle in top-right
2. Click **"Save"**

✅ **Checkpoint**: Workflow is active and webhook URL is copied

---

## Step 5: Update Flask Backend (2 minutes)

### In your Flask backend `.env` file:

```bash
# Add this line with your N8N webhook URL
N8N_WEBHOOK_URL=https://your-name.app.n8n.cloud/webhook/task-sync
```

### Restart Flask:

```bash
cd task-sync-hub/backend
python app.py
```

✅ **Checkpoint**: Backend is running with N8N webhook configured

---

## Step 6: Test End-to-End (3 minutes)

### Test 1: Create Task from Frontend

1. Open your browser to `http://localhost:5000` (or your frontend URL)
2. Navigate to **Create Task** page
3. Fill in:
   - **Title**: "Test N8N Integration"
   - **Description**: "Testing task sync"
   - **Status**: To Do
   - **Priority**: Medium
4. Click **"Create Task"**

### Test 2: Check N8N Execution

1. Go to N8N dashboard
2. Click **"Executions"** in sidebar
3. You should see a new execution
4. Click on it to see details
5. All nodes should be green ✅

### Test 3: Check Notion

1. Open your Notion database
2. You should see the new task!
3. Verify **Loop Token** is filled

### Test 4: Check Database

```sql
-- Check task was created
SELECT * FROM tasks_master ORDER BY created_at DESC LIMIT 1;

-- Check mapping was created
SELECT * FROM task_mappings ORDER BY created_at DESC LIMIT 1;

-- Check sync event was logged
SELECT * FROM sync_events ORDER BY created_at DESC LIMIT 1;
```

✅ **Checkpoint**: Task synced successfully!

---

## 🎉 Success! You've Set Up N8N!

### What You've Accomplished:

✅ Created N8N account  
✅ Connected to PostgreSQL database  
✅ Set up Notion integration  
✅ Created Task Sync workflow  
✅ Tested end-to-end synchronization  

### What's Working:

- ✅ Tasks created in frontend sync to Notion
- ✅ Loop tokens prevent infinite loops
- ✅ Database tracks all sync events
- ✅ Mappings link tasks across platforms

---

## 🚀 Next Steps (Optional)

### Add More Platforms:

1. Get API keys for Trello, Asana, or ClickUp
2. Add HTTP Request nodes for each platform
3. Follow the same pattern as Notion node

### Create Workflow 2 - Loop Prevention:

1. Follow `WORKFLOW-SETUP-GUIDE.md` section for Workflow 2
2. This enables bidirectional sync
3. Prevents infinite loops when platforms update tasks

### Create Workflow 3 - Retry Processing:

1. Follow `WORKFLOW-SETUP-GUIDE.md` section for Workflow 3
2. Automatically retries failed syncs
3. Uses exponential backoff

---

## 🐛 Troubleshooting

### Webhook Not Triggering

**Problem**: N8N workflow doesn't execute when creating task

**Solution**:
1. Check Flask backend logs for webhook call
2. Verify `N8N_WEBHOOK_URL` in `.env` is correct
3. Test webhook with curl:

```bash
curl -X POST https://your-name.app.n8n.cloud/webhook/task-sync \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-123",
    "title": "Test Task",
    "platform_source": "web",
    "loop_token": "abc-123"
  }'
```

### Database Connection Failed

**Problem**: Postgres nodes show error

**Solution**:
1. Verify database is running: `psql -U postgres -d task_sync_hub`
2. Check credentials in N8N are correct
3. Test connection in N8N credentials page

### Notion API Error

**Problem**: HTTP Request node fails with 401/403

**Solution**:
1. Verify API key is correct
2. Check database is shared with integration
3. Test API key with curl:

```bash
curl -X POST https://api.notion.com/v1/pages \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json" \
  -d '{
    "parent": {"database_id": "YOUR_DB_ID"},
    "properties": {
      "Title": {"title": [{"text": {"content": "Test"}}]}
    }
  }'
```

### Task Not Appearing in Notion

**Problem**: Workflow executes but task doesn't appear

**Solution**:
1. Check N8N execution log for errors
2. Verify database ID is correct
3. Check Notion database has required columns
4. Verify integration has access to database

---

## 📚 Additional Resources

- **Full Setup Guide**: `README.md`
- **Detailed Workflows**: `WORKFLOW-SETUP-GUIDE.md`
- **Platform APIs**: `PLATFORM-API-SETUP.md`
- **N8N Documentation**: https://docs.n8n.io
- **Notion API**: https://developers.notion.com

---

## 💡 Tips for Success

1. **Start Simple**: Get one platform working first (Notion is easiest)
2. **Test Each Node**: Use "Execute Node" to test as you build
3. **Check Logs**: N8N execution logs show detailed errors
4. **Use Test Data**: Create test tasks to verify sync
5. **Monitor Database**: Check tables to verify data flow

---

## 🎯 Your N8N Setup is Complete!

You now have:
- ✅ Working task synchronization
- ✅ Loop prevention with tokens
- ✅ Database tracking
- ✅ Error logging

**Ready to add more platforms?** Follow the same pattern for Trello, Asana, and ClickUp!

**Need help?** Check the troubleshooting section or review the detailed guides.

---

**Congratulations! 🎉 Your Task Sync Hub is now powered by N8N automation!**
