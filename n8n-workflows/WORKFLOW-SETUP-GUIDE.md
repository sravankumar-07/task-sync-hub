# N8N Workflow Setup Guide - Step by Step

## Important Note

N8N workflows are best created through the N8N visual interface rather than importing JSON files. This guide will walk you through creating each workflow node-by-node.

---

## Workflow 1: Task Synchronization Workflow

### Overview
- **Purpose**: Sync newly created tasks to all connected platforms
- **Trigger**: Webhook from Flask backend
- **Nodes**: 12 nodes total

### Step-by-Step Creation

#### Node 1: Webhook Trigger
1. Click **Add Node** → **Trigger** → **Webhook**
2. Configure:
   - **HTTP Method**: POST
   - **Path**: `task-sync`
   - **Authentication**: None
   - **Respond**: Immediately
   - **Response Code**: 200
3. Save and copy the **Production URL**

#### Node 2: Extract Task Data (Function)
1. Add **Function** node
2. Name it: "Extract Task Data"
3. Paste this code:
```javascript
// Extract task data from webhook payload
const task = $input.item.json;

return {
  json: {
    canonicalTaskId: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.due_date,
    platformSource: task.platform_source,
    loopToken: task.loop_token,
    taskData: task
  }
};
```

#### Node 3: Query Connected Platforms (PostgreSQL)
1. Add **PostgreSQL** node
2. Name it: "Query Connected Platforms"
3. Configure:
   - **Operation**: Execute Query
   - **Query**:
```sql
SELECT DISTINCT platform_name 
FROM task_mappings 
WHERE canonical_task_id = '{{$json.canonicalTaskId}}'
```
4. Add PostgreSQL credentials (see main README)

#### Node 4: Check If Platforms Exist (IF)
1. Add **IF** node
2. Name it: "Check If Platforms Exist"
3. Configure:
   - **Condition**: `{{$json.platform_name}}` is not empty
   - **True**: Continue to platform sync
   - **False**: End workflow

#### Node 5: Split Into Platforms (Split In Batches)
1. Add **Split In Batches** node
2. Name it: "For Each Platform"
3. Configure:
   - **Batch Size**: 1
   - **Options**: Reset

#### Node 6: Switch by Platform (Switch)
1. Add **Switch** node
2. Name it: "Switch by Platform"
3. Configure 4 routes:
   - Route 0: `{{$json.platform_name}} === 'notion'`
   - Route 1: `{{$json.platform_name}} === 'trello'`
   - Route 2: `{{$json.platform_name}} === 'asana'`
   - Route 3: `{{$json.platform_name}} === 'clickup'`

#### Node 7a: Create Notion Task (HTTP Request)
1. Add **HTTP Request** node
2. Name it: "Create Notion Task"
3. Configure:
   - **Method**: POST
   - **URL**: `https://api.notion.com/v1/pages`
   - **Authentication**: Header Auth
     - **Name**: Authorization
     - **Value**: `Bearer {{$env.NOTION_API_KEY}}`
   - **Headers**:
     - `Notion-Version`: `2022-06-28`
     - `Content-Type`: `application/json`
   - **Body** (JSON):
```json
{
  "parent": {
    "database_id": "{{$env.NOTION_DATABASE_ID}}"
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

#### Node 7b: Create Trello Card (HTTP Request)
1. Add **HTTP Request** node
2. Name it: "Create Trello Card"
3. Configure:
   - **Method**: POST
   - **URL**: `https://api.trello.com/1/cards`
   - **Send Query Parameters**: Yes
     - `key`: `{{$env.TRELLO_API_KEY}}`
     - `token`: `{{$env.TRELLO_TOKEN}}`
     - `idList`: `{{$env.TRELLO_LIST_ID}}`
     - `name`: `{{$json.title}}`
     - `desc`: `{{$json.description}}\n\nLoop Token: {{$json.loopToken}}`

#### Node 7c: Create Asana Task (HTTP Request)
1. Add **HTTP Request** node
2. Name it: "Create Asana Task"
3. Configure:
   - **Method**: POST
   - **URL**: `https://app.asana.com/api/1.0/tasks`
   - **Authentication**: Header Auth
     - **Name**: Authorization
     - **Value**: `Bearer {{$env.ASANA_ACCESS_TOKEN}}`
   - **Body** (JSON):
```json
{
  "data": {
    "name": "{{$json.title}}",
    "notes": "{{$json.description}}\n\nLoop Token: {{$json.loopToken}}",
    "projects": ["{{$env.ASANA_PROJECT_ID}}"]
  }
}
```

#### Node 7d: Create ClickUp Task (HTTP Request)
1. Add **HTTP Request** node
2. Name it: "Create ClickUp Task"
3. Configure:
   - **Method**: POST
   - **URL**: `https://api.clickup.com/api/v2/list/{{$env.CLICKUP_LIST_ID}}/task`
   - **Authentication**: Header Auth
     - **Name**: Authorization
     - **Value**: `{{$env.CLICKUP_API_TOKEN}}`
   - **Body** (JSON):
```json
{
  "name": "{{$json.title}}",
  "description": "{{$json.description}}\n\nLoop Token: {{$json.loopToken}}",
  "status": "{{$json.status}}"
}
```

#### Node 8: Check Sync Success (IF)
1. Add **IF** node after each platform node
2. Name it: "Check Sync Success"
3. Configure:
   - **Condition**: `{{$json.id}}` exists
   - **True**: Insert mapping (success path)
   - **False**: Insert retry queue (failure path)

#### Node 9: Insert Task Mapping (PostgreSQL)
1. Add **PostgreSQL** node (success path)
2. Name it: "Insert Task Mapping"
3. Configure:
   - **Query**:
```sql
INSERT INTO task_mappings (canonical_task_id, platform_name, external_task_id, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  '{{$json.platform_name}}',
  '{{$json.id}}',
  NOW()
)
ON CONFLICT DO NOTHING
```

#### Node 10: Insert Success Event (PostgreSQL)
1. Add **PostgreSQL** node (after mapping)
2. Name it: "Insert Success Event"
3. Configure:
   - **Query**:
```sql
INSERT INTO sync_events (canonical_task_id, event_type, source_platform, target_platform, status, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  'create',
  '{{$json.platformSource}}',
  '{{$json.platform_name}}',
  'success',
  NOW()
)
```

#### Node 11: Insert Retry Queue (PostgreSQL)
1. Add **PostgreSQL** node (failure path)
2. Name it: "Insert Retry Queue"
3. Configure:
   - **Query**:
```sql
INSERT INTO retry_queue (canonical_task_id, target_platform, operation_type, payload, retry_count, next_retry_at, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  '{{$json.platform_name}}',
  'create',
  '{{$json.taskData}}'::jsonb,
  0,
  NOW() + INTERVAL '5 minutes',
  NOW()
)
```

#### Node 12: Insert Failed Event (PostgreSQL)
1. Add **PostgreSQL** node (after retry queue)
2. Name it: "Insert Failed Event"
3. Configure:
   - **Query**:
```sql
INSERT INTO sync_events (canonical_task_id, event_type, source_platform, target_platform, status, error_message, created_at)
VALUES (
  '{{$json.canonicalTaskId}}',
  'create',
  '{{$json.platformSource}}',
  '{{$json.platform_name}}',
  'failed',
  '{{$json.error}}',
  NOW()
)
```

### Connect the Nodes

1. Webhook → Extract Task Data
2. Extract Task Data → Query Connected Platforms
3. Query Connected Platforms → Check If Platforms Exist
4. Check If Platforms Exist (True) → Split Into Platforms
5. Split Into Platforms → Switch by Platform
6. Switch Route 0 → Create Notion Task
7. Switch Route 1 → Create Trello Card
8. Switch Route 2 → Create Asana Task
9. Switch Route 3 → Create ClickUp Task
10. Each platform node → Check Sync Success
11. Check Sync Success (True) → Insert Task Mapping → Insert Success Event
12. Check Sync Success (False) → Insert Retry Queue → Insert Failed Event
13. Both paths → Loop back to Split Into Platforms

### Activate Workflow

1. Click **Active** toggle in top-right
2. Save workflow
3. Copy webhook URL for Flask backend

---

## Workflow 2: Platform Webhook Handler (Loop Prevention)

### Overview
- **Purpose**: Prevent infinite sync loops from platform updates
- **Trigger**: Webhook from external platforms
- **Nodes**: 7 nodes total

### Step-by-Step Creation

#### Node 1: Webhook Trigger
1. Add **Webhook** trigger
2. Configure:
   - **HTTP Method**: POST
   - **Path**: `platform-update`
   - **Authentication**: None

#### Node 2: Extract Loop Token (Function)
1. Add **Function** node
2. Name it: "Extract Loop Token"
3. Code:
```javascript
const payload = $input.item.json;
let loopToken = null;
let platform = payload.platform || 'unknown';

// Extract loop token based on platform
if (platform === 'notion') {
  loopToken = payload.properties?.['Loop Token']?.rich_text?.[0]?.text?.content;
} else if (platform === 'trello') {
  const match = payload.desc?.match(/Loop Token: ([a-f0-9-]+)/);
  loopToken = match ? match[1] : null;
} else if (platform === 'asana') {
  const match = payload.notes?.match(/Loop Token: ([a-f0-9-]+)/);
  loopToken = match ? match[1] : null;
} else if (platform === 'clickup') {
  const match = payload.description?.match(/Loop Token: ([a-f0-9-]+)/);
  loopToken = match ? match[1] : null;
}

return {
  json: {
    payload,
    loopToken,
    platform,
    title: payload.name || payload.title,
    description: payload.description || payload.desc || payload.notes
  }
};
```

#### Node 3: Check Loop Token Exists (IF)
1. Add **IF** node
2. Configure:
   - **Condition**: `{{$json.loopToken}}` is not empty

#### Node 4: Query Loop Token (PostgreSQL)
1. Add **PostgreSQL** node (True path)
2. Name it: "Query Loop Token"
3. Query:
```sql
SELECT id FROM tasks_master WHERE loop_token = '{{$json.loopToken}}'
```

#### Node 5: Check If Loop Detected (IF)
1. Add **IF** node
2. Configure:
   - **Condition**: `{{$json.id}}` exists
   - **True**: End (loop detected)
   - **False**: Continue to create task

#### Node 6: Insert New Task (PostgreSQL)
1. Add **PostgreSQL** node (False path)
2. Name it: "Insert New Task"
3. Query:
```sql
INSERT INTO tasks_master (title, description, platform_source, loop_token, created_at, updated_at)
VALUES (
  '{{$json.title}}',
  '{{$json.description}}',
  '{{$json.platform}}',
  gen_random_uuid(),
  NOW(),
  NOW()
)
RETURNING id, loop_token
```

#### Node 7: Trigger Task Sync (HTTP Request)
1. Add **HTTP Request** node
2. Name it: "Trigger Task Sync"
3. Configure:
   - **Method**: POST
   - **URL**: `{{$env.N8N_WEBHOOK_URL}}/webhook/task-sync`
   - **Body**: Pass task data from previous node

### Activate Workflow

1. Click **Active** toggle
2. Save workflow
3. Copy webhook URL for platform configurations

---

## Workflow 3: Retry Processing Workflow

### Overview
- **Purpose**: Automatically retry failed syncs
- **Trigger**: Schedule (every 5 minutes)
- **Nodes**: 9 nodes total

### Step-by-Step Creation

#### Node 1: Schedule Trigger
1. Add **Schedule Trigger**
2. Configure:
   - **Trigger Interval**: Every 5 minutes
   - **Timezone**: UTC

#### Node 2: Query Retry Queue (PostgreSQL)
1. Add **PostgreSQL** node
2. Name it: "Query Retry Queue"
3. Query:
```sql
SELECT id, canonical_task_id, target_platform, operation_type, payload, retry_count, max_retries
FROM retry_queue
WHERE next_retry_at <= NOW()
ORDER BY created_at ASC
LIMIT 10
```

#### Node 3: Check If Entries Exist (IF)
1. Add **IF** node
2. Configure:
   - **Condition**: `{{$json.id}}` exists

#### Node 4: Split Into Entries (Split In Batches)
1. Add **Split In Batches** node
2. Configure:
   - **Batch Size**: 1

#### Node 5: Check Retry Count (IF)
1. Add **IF** node
2. Configure:
   - **Condition**: `{{$json.retry_count}} < {{$json.max_retries}}`

#### Node 6: Attempt Sync (HTTP Request)
1. Add **HTTP Request** node (True path)
2. Name it: "Attempt Sync"
3. Configure dynamically based on target_platform
4. Use same configuration as Workflow 1 platform nodes

#### Node 7: Check Sync Success (IF)
1. Add **IF** node
2. Configure:
   - **Condition**: `{{$json.id}}` exists

#### Node 8a: Delete from Queue (Success) (PostgreSQL)
1. Add **PostgreSQL** node (True path)
2. Query:
```sql
DELETE FROM retry_queue WHERE id = {{$json.retryId}}
```

#### Node 8b: Update Retry Count (Failure) (PostgreSQL)
1. Add **PostgreSQL** node (False path)
2. Query:
```sql
UPDATE retry_queue
SET retry_count = retry_count + 1,
    last_attempted_at = NOW(),
    next_retry_at = NOW() + INTERVAL '{{5 * Math.pow(2, $json.retry_count)}} minutes'
WHERE id = {{$json.retryId}}
```

#### Node 9: Delete Max Retries (PostgreSQL)
1. Add **PostgreSQL** node (False path from retry count check)
2. Query:
```sql
DELETE FROM retry_queue WHERE id = {{$json.id}}
```

### Activate Workflow

1. Click **Active** toggle
2. Save workflow
3. Workflow will run automatically every 5 minutes

---

## Testing Your Workflows

### Test Workflow 1: Task Sync
```bash
# Test webhook with curl
curl -X POST https://your-n8n-instance.app.n8n.cloud/webhook/task-sync \
  -H "Content-Type: application/json" \
  -d '{
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Test Task",
    "description": "Testing N8N workflow",
    "status": "To Do",
    "priority": "Medium",
    "platform_source": "web",
    "loop_token": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
  }'
```

### Test Workflow 2: Loop Prevention
```bash
# Test platform webhook
curl -X POST https://your-n8n-instance.app.n8n.cloud/webhook/platform-update \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "notion",
    "name": "Test from Notion",
    "properties": {
      "Loop Token": {
        "rich_text": [{
          "text": {
            "content": "existing-loop-token-123"
          }
        }]
      }
    }
  }'
```

### Test Workflow 3: Retry Processing
1. Insert a test entry into retry_queue:
```sql
INSERT INTO retry_queue (canonical_task_id, target_platform, operation_type, payload, retry_count, next_retry_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'notion',
  'create',
  '{"title":"Test","description":"Test"}'::jsonb,
  0,
  NOW()
);
```
2. Wait 5 minutes for schedule trigger
3. Check N8N execution log

---

## Next Steps

After creating all workflows:

1. ✅ Test each workflow individually
2. ✅ Verify database entries are created correctly
3. ✅ Test end-to-end flow (create task → sync → verify)
4. ✅ Configure platform webhooks
5. ✅ Monitor execution logs
6. ✅ Set up error alerts

---

## Common Issues

### Workflow doesn't trigger
- Check workflow is Active
- Verify webhook URL is correct
- Test with curl command

### Database connection fails
- Verify PostgreSQL credentials
- Check database is accessible
- Test connection with psql

### Platform API errors
- Verify API keys in environment variables
- Check API key permissions
- Review platform API documentation

---

For detailed troubleshooting, see the main README.md file.
