# N8N Configuration Guide for Task Sync Hub

This guide shows you how to configure your N8N workflow with platform API keys.

---

## Overview

Task Sync Hub uses N8N to synchronize tasks across all platforms. You configure API keys **once in N8N**, and they work for all tasks automatically.

**Your N8N Instance**: https://chilukoti.app.n8n.cloud

---

## Step 1: Get Your API Keys

### Notion
1. Go to: https://www.notion.so/my-integrations
2. Click **"+ New integration"**
3. Name it "Task Sync Hub"
4. Copy the **Internal Integration Token** (starts with `ntn_`)
5. **CRITICAL**: You must connect the integration to your database:
   - Open your Notion database: https://www.notion.so/3555e5cafc04806da432fd154f5a5be7
   - Click the **"..."** menu (three dots in the top-right corner)
   - Click **"Connections"** or **"Add connections"**
   - Find and select **"Task Sync Hub"** integration
   - Click **"Confirm"** or **"Add"**
6. Copy the **Database ID** from the URL (already have: `3555e5cafc04806da432fd154f5a5be7`)

### Trello
1. Go to: https://trello.com/app-key
2. Copy your **API Key**
3. Click the **"Token"** link and authorize
4. Copy the **Token**
5. Open your Trello board, add `.json` to URL
6. Find and copy the **List ID** (`idList`)

### Asana
1. Go to: https://app.asana.com/0/my-apps
2. Click **"+ Create new token"**
3. Name it "Task Sync Hub"
4. Copy the **Personal Access Token**
5. Copy your **Project ID** from the project URL

### ClickUp
1. Go to: https://app.clickup.com/settings/apps
2. Scroll to **"API Token"**
3. Click **"Generate"** or **"Copy"** if you already have one
4. Copy the **API Token** (starts with `pk_`)
5. Copy your **List ID** from the list URL

---

## Step 2: Configure N8N Workflow

### Open Your N8N Workflow
1. Go to: https://chilukoti.app.n8n.cloud
2. Open your **"Task Sync Workflow"**

### Configure Each Platform Node

#### Notion Node
1. Click on the **Notion** node
2. Click **"Create New Credential"**
3. Paste your **API Key** (Internal Integration Token)
4. Save the credential
5. In the node settings:
   - **Database ID**: Paste your database ID
   - **Properties**: Map Title, Status, Priority, Loop Token

#### Trello Node
1. Click on the **Trello** node
2. Click **"Create New Credential"**
3. Enter:
   - **API Key**: Your Trello API key
   - **API Token**: Your Trello token
4. Save the credential
5. In the node settings:
   - **List ID**: Paste your list ID

#### Asana Node
1. Click on the **Asana** node
2. Click **"Create New Credential"**
3. Paste your **Personal Access Token**
4. Save the credential
5. In the node settings:
   - **Project ID**: Paste your project ID

#### ClickUp Node
1. Click on the **ClickUp** node
2. Click **"Create New Credential"**
3. Paste your **API Token**
4. Save the credential
5. In the node settings:
   - **List ID**: Paste your list ID

---

## Step 3: Test the Workflow

### Activate the Workflow
1. Click the **"Active"** toggle in the top-right
2. The workflow is now listening for tasks

### Test with a Task
1. Go to Task Sync Hub: http://localhost:3000/create-task.html
2. Create a test task:
   - **Title**: "Test N8N Sync"
   - **Description**: "Testing platform synchronization"
   - **Status**: To Do
   - **Priority**: Medium
3. Click **"Create Task"**

### Verify Synchronization
1. Check your N8N workflow executions (click "Executions" tab)
2. You should see a successful execution
3. Check each platform:
   - **Notion**: Task should appear in your database
   - **Trello**: Card should appear in your list
   - **Asana**: Task should appear in your project
   - **ClickUp**: Task should appear in your list

---

## Step 4: Verify in Task Sync Hub

1. Go to: http://localhost:3000/integrations.html
2. Platforms will show as **"Active"** once tasks are synced
3. Task count will update automatically

---

## Troubleshooting

### Platform Not Syncing

**Check N8N Execution Logs**:
1. Go to N8N → Executions tab
2. Click on the failed execution
3. Check which node failed
4. Read the error message

**Common Issues**:

- **Notion**: "The resource you are requesting could not be found"
  - **Root Cause**: The integration exists but doesn't have access to the database
  - **Solution**: 
    1. Open your database: https://www.notion.so/3555e5cafc04806da432fd154f5a5be7
    2. Click the **"..."** menu (three dots, top-right)
    3. Click **"Connections"** or **"Add connections"**
    4. Select **"Task Sync Hub"** integration
    5. Click **"Confirm"**
    6. Go back to N8N and test again - properties should now load automatically
  
- **Trello**: "Invalid token"
  - Solution: Regenerate your token at https://trello.com/app-key
  
- **Asana**: "Not authorized"
  - Solution: Create a new Personal Access Token
  
- **ClickUp**: "List not found"
  - Solution: Verify your List ID is correct

### Webhook Not Triggering

1. Check backend is running: http://localhost:5000/api/health
2. Verify N8N webhook URL in `.env` file
3. Test webhook manually:
   ```bash
   curl -X POST https://chilukoti.app.n8n.cloud/webhook-test/task-sync \
     -H "Content-Type: application/json" \
     -d '{"title":"Test","status":"To Do","priority":"Medium","loop_token":"test-123"}'
   ```

### Loop Prevention

Each task has a unique `loop_token` (UUID) that prevents infinite sync loops:
- Task created in Task Sync Hub → N8N adds loop_token to all platforms
- Task updated in Notion → N8N checks loop_token, skips if already synced
- Task updated in Trello → N8N checks loop_token, skips if already synced

**Where loop_token is stored**:
- **Notion**: Custom property "Loop Token"
- **Trello**: In card description
- **Asana**: In task notes
- **ClickUp**: In task description

---

## API Key Security

### Best Practices
- ✅ Store API keys only in N8N (encrypted)
- ✅ Use minimum required permissions
- ✅ Rotate keys every 90 days
- ✅ Never commit keys to version control
- ✅ Use separate keys for development/production

### Revoking Access
If you need to revoke access:
1. Delete the credential in N8N
2. Revoke the API key in the platform
3. Generate a new key and update N8N

---

## Next Steps

Once all platforms are configured:

1. ✅ Create tasks in Task Sync Hub
2. ✅ Verify they sync to all platforms
3. ✅ Check integrations page shows "Active" status
4. ✅ Monitor N8N execution logs
5. ✅ Set up error notifications in N8N (optional)

---

## Support

- **N8N Documentation**: https://docs.n8n.io
- **Platform API Docs**: See `PLATFORM-API-SETUP.md`
- **Workflow Setup**: See `WORKFLOW-SETUP-GUIDE.md`

---

**Your N8N Dashboard**: https://chilukoti.app.n8n.cloud

Configure your API keys there, and Task Sync Hub will automatically sync tasks to all platforms! 🚀
