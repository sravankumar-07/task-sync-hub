# Platform API Setup Guide

This guide explains how to get API keys and configure each platform for Task Sync Hub.

---

## Notion Setup

### Step 1: Create Notion Integration

1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Click **+ New integration**
3. Fill in details:
   - **Name**: Task Sync Hub
   - **Associated workspace**: Select your workspace
   - **Type**: Internal integration
4. Click **Submit**
5. Copy the **Internal Integration Token** (starts with `secret_`)
6. Save as `NOTION_API_KEY`

### Step 2: Create Notion Database

1. Open Notion and create a new database
2. Add these properties:
   - **Title** (Title type) - Task title
   - **Status** (Select type) - Options: To Do, In Progress, Done
   - **Priority** (Select type) - Options: Low, Medium, High
   - **Loop Token** (Text type) - For loop prevention
3. Click **Share** in top-right
4. Click **Invite** and select your integration
5. Copy the database ID from URL:
   - URL format: `https://notion.so/workspace/DATABASE_ID?v=...`
   - Save as `NOTION_DATABASE_ID`

### Step 3: Test Connection

```bash
curl -X POST https://api.notion.com/v1/pages \
  -H "Authorization: Bearer YOUR_NOTION_API_KEY" \
  -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json" \
  -d '{
    "parent": {"database_id": "YOUR_DATABASE_ID"},
    "properties": {
      "Title": {"title": [{"text": {"content": "Test Task"}}]}
    }
  }'
```

---

## Trello Setup

### Step 1: Get API Key

1. Go to [Trello Power-Ups Admin](https://trello.com/power-ups/admin)
2. Click **New** to create a new Power-Up
3. Fill in details:
   - **Power-Up name**: Task Sync Hub
   - **Workspace**: Select your workspace
4. Click **Generate a new API key**
5. Copy the **API Key**
6. Save as `TRELLO_API_KEY`

### Step 2: Generate Token

1. On the same page, click the **Token** link
2. Click **Allow** to authorize
3. Copy the **Token**
4. Save as `TRELLO_TOKEN`

### Step 3: Get List ID

1. Open your Trello board
2. Open a card in the list you want to use
3. Add `.json` to the URL and press Enter
4. Find `idList` in the JSON response
5. Save as `TRELLO_LIST_ID`

### Step 4: Test Connection

```bash
curl "https://api.trello.com/1/cards?key=YOUR_API_KEY&token=YOUR_TOKEN&idList=YOUR_LIST_ID&name=Test%20Task"
```

---

## Asana Setup

### Step 1: Create Personal Access Token

1. Go to [Asana Developer Console](https://app.asana.com/0/developer-console)
2. Click **+ Create new token**
3. Fill in details:
   - **Token name**: Task Sync Hub
   - **Description**: API access for task synchronization
4. Click **Create token**
5. Copy the token (starts with `0/`)
6. Save as `ASANA_ACCESS_TOKEN`

### Step 2: Get Project ID

1. Open your Asana project
2. Copy the project ID from the URL:
   - URL format: `https://app.asana.com/0/PROJECT_ID/list`
3. Save as `ASANA_PROJECT_ID`

### Step 3: Test Connection

```bash
curl -X POST https://app.asana.com/api/1.0/tasks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "name": "Test Task",
      "projects": ["YOUR_PROJECT_ID"]
    }
  }'
```

---

## ClickUp Setup

### Step 1: Generate API Token

1. Go to [ClickUp Settings](https://app.clickup.com/settings/apps)
2. Click **Apps** in the sidebar
3. Click **Generate** under API Token
4. Copy the token (starts with `pk_`)
5. Save as `CLICKUP_API_TOKEN`

### Step 2: Get List ID

1. Open your ClickUp list
2. Copy the list ID from the URL:
   - URL format: `https://app.clickup.com/WORKSPACE_ID/v/li/LIST_ID`
3. Or use the API:
```bash
curl -H "Authorization: YOUR_API_TOKEN" \
  https://api.clickup.com/api/v2/team
```
4. Save as `CLICKUP_LIST_ID`

### Step 3: Test Connection

```bash
curl -X POST https://api.clickup.com/api/v2/list/YOUR_LIST_ID/task \
  -H "Authorization: YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Task",
    "description": "Testing API connection"
  }'
```

---

## Webhook Configuration (Optional - For Bidirectional Sync)

### Notion Webhooks

Notion doesn't support webhooks directly. Use polling or Notion API changes endpoint:

```javascript
// In N8N, use Schedule Trigger to poll for changes
// Query Notion database every 5 minutes
// Check for tasks without loop_token
```

### Trello Webhooks

1. Use Trello API to create webhook:
```bash
curl -X POST "https://api.trello.com/1/webhooks/?key=YOUR_API_KEY&token=YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Task Sync Hub Webhook",
    "callbackURL": "https://your-n8n-instance.app.n8n.cloud/webhook/platform-update",
    "idModel": "YOUR_BOARD_ID"
  }'
```

### Asana Webhooks

1. Use Asana API to create webhook:
```bash
curl -X POST https://app.asana.com/api/1.0/webhooks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resource": "YOUR_PROJECT_ID",
    "target": "https://your-n8n-instance.app.n8n.cloud/webhook/platform-update"
  }'
```

### ClickUp Webhooks

1. Go to ClickUp Settings → Integrations → Webhooks
2. Click **Create Webhook**
3. Configure:
   - **Endpoint**: `https://your-n8n-instance.app.n8n.cloud/webhook/platform-update`
   - **Events**: Task Created, Task Updated
   - **List**: Select your list
4. Click **Create**

---

## API Rate Limits

### Notion
- **Rate Limit**: 3 requests per second
- **Strategy**: Implement exponential backoff

### Trello
- **Rate Limit**: 100 requests per 10 seconds per token
- **Strategy**: Batch operations when possible

### Asana
- **Rate Limit**: 1500 requests per minute
- **Strategy**: Use pagination for large datasets

### ClickUp
- **Rate Limit**: 100 requests per minute
- **Strategy**: Implement request queuing

---

## Security Best Practices

1. **Store API Keys Securely**
   - Use environment variables
   - Never commit to version control
   - Rotate keys regularly

2. **Use Minimum Permissions**
   - Notion: Read and write to specific database only
   - Trello: Access to specific board only
   - Asana: Access to specific project only
   - ClickUp: Access to specific list only

3. **Monitor API Usage**
   - Set up alerts for rate limit warnings
   - Log all API calls
   - Review access logs regularly

4. **Validate Webhooks**
   - Verify webhook signatures when available
   - Use HTTPS only
   - Implement IP whitelisting if possible

---

## Troubleshooting

### Authentication Errors (401/403)

**Problem**: API returns unauthorized error

**Solutions**:
- Verify API key is correct
- Check API key hasn't expired
- Ensure proper permissions are granted
- Test with curl command

### Rate Limit Errors (429)

**Problem**: Too many requests

**Solutions**:
- Implement exponential backoff
- Reduce request frequency
- Use batch operations
- Cache responses when possible

### Invalid Request Errors (400)

**Problem**: API rejects request

**Solutions**:
- Verify request body format
- Check required fields are present
- Validate data types
- Review platform API documentation

### Connection Errors

**Problem**: Cannot reach API endpoint

**Solutions**:
- Check internet connection
- Verify API endpoint URL
- Test with curl command
- Check firewall settings

---

## Testing Checklist

Before going live, test each platform:

- [ ] Notion: Create task successfully
- [ ] Trello: Create card successfully
- [ ] Asana: Create task successfully
- [ ] ClickUp: Create task successfully
- [ ] Notion: Loop token saved correctly
- [ ] Trello: Loop token in description
- [ ] Asana: Loop token in notes
- [ ] ClickUp: Loop token in description
- [ ] All platforms: Task data syncs correctly
- [ ] All platforms: Webhooks trigger correctly

---

## Support Resources

- **Notion API**: https://developers.notion.com
- **Trello API**: https://developer.atlassian.com/cloud/trello
- **Asana API**: https://developers.asana.com
- **ClickUp API**: https://clickup.com/api
- **N8N Documentation**: https://docs.n8n.io

---

## Next Steps

After configuring all platforms:

1. ✅ Test each API connection individually
2. ✅ Configure N8N workflows with API keys
3. ✅ Test task synchronization
4. ✅ Set up webhooks for bidirectional sync
5. ✅ Monitor API usage and logs
6. ✅ Document any custom configurations
