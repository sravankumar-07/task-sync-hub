# Task Sync Hub - Complete Setup Checklist

Use this checklist to track your progress through the full setup.

---

## 📋 Setup Progress

### Phase 1: Prerequisites ⏳

- [ ] **PostgreSQL Installed**
  - Download from: https://www.postgresql.org/download/windows/
  - Remember postgres password
  - Default port: 5432

- [ ] **N8N Account Created**
  - Sign up at: https://n8n.cloud
  - Email verified
  - Logged in to dashboard
  - Instance URL copied: `___________________________`

- [ ] **Platform API Keys** (at least one)
  - [ ] Notion API Key + Database ID
  - [ ] Trello API Key + Token + List ID
  - [ ] Asana Access Token + Project ID
  - [ ] ClickUp API Token + List ID

---

### Phase 2: Database Setup ✅ COMPLETE

- [x] **Database Created**
  - Database name: `task_sync_hub`
  - User: `postgres`
  - Password saved securely

- [x] **Tables Created**
  - [x] Run `setup.sql` script
  - [x] Verify 4 tables exist:
    - [x] tasks_master
    - [x] task_mappings
    - [x] sync_events
    - [x] retry_queue

- [x] **Database Tested**
  - [x] Insert test task
  - [x] Query test task
  - [x] Connection works

**Connection Details:**
```
Host: localhost
Port: 5432
Database: task_sync_hub
User: postgres
Password: _______________
```

---

### Phase 3: N8N Workflows ⏳

#### Workflow 1: Task Synchronization

- [ ] **Workflow Created**
  - Name: "Task Sync Workflow"
  - Webhook URL copied: `___________________________`

- [ ] **Nodes Added** (6 nodes minimum)
  - [ ] Node 1: Webhook Trigger
  - [ ] Node 2: Function (Extract Data)
  - [ ] Node 3: PostgreSQL (Query Platforms)
  - [ ] Node 4: HTTP Request (Notion/Trello/Asana/ClickUp)
  - [ ] Node 5: PostgreSQL (Insert Mapping)
  - [ ] Node 6: PostgreSQL (Log Event)

- [ ] **Workflow Activated**
  - Active toggle ON
  - Workflow saved

#### Workflow 2: Loop Prevention (Optional)

- [ ] **Workflow Created**
  - Name: "Platform Webhook Handler"
  - Webhook URL copied: `___________________________`

- [ ] **Nodes Added** (7 nodes)
  - [ ] Webhook Trigger
  - [ ] Function (Extract Loop Token)
  - [ ] IF (Check Loop Token)
  - [ ] PostgreSQL (Query Loop Token)
  - [ ] IF (Loop Detection)
  - [ ] PostgreSQL (Insert Task)
  - [ ] HTTP Request (Trigger Sync)

- [ ] **Workflow Activated**

#### Workflow 3: Retry Processing (Optional)

- [ ] **Workflow Created**
  - Name: "Retry Processing"
  - Schedule: Every 5 minutes

- [ ] **Nodes Added** (9 nodes)
  - [ ] Schedule Trigger
  - [ ] PostgreSQL (Query Retry Queue)
  - [ ] IF (Check Entries)
  - [ ] Split In Batches
  - [ ] IF (Check Retry Count)
  - [ ] HTTP Request (Attempt Sync)
  - [ ] IF (Check Success)
  - [ ] PostgreSQL (Delete/Update)
  - [ ] PostgreSQL (Log Event)

- [ ] **Workflow Activated**

---

### Phase 4: Backend Setup ⏳

- [x] **Environment Variables**
  - [x] Create `.env` file in `backend/` folder
  - [x] Add database credentials
  - [x] Add N8N webhook URL
  - [ ] Update DB_PASSWORD in .env file (USER ACTION REQUIRED)

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_sync_hub
DB_USER=postgres
DB_PASSWORD=_______________

# N8N
N8N_WEBHOOK_URL=___________________________

# Platform APIs (optional)
NOTION_API_KEY=_______________
TRELLO_API_KEY=_______________
ASANA_ACCESS_TOKEN=_______________
CLICKUP_API_TOKEN=_______________
```

- [ ] **Dependencies Installed**
  ```bash
  cd task-sync-hub/backend
  pip install -r requirements.txt
  ```

- [ ] **Backend Started**
  ```bash
  python app.py
  ```
  - [ ] Server running on http://localhost:5000
  - [ ] No errors in console

---

### Phase 5: Testing ⏳

#### Database Tests

- [ ] **Direct Database Test**
  ```sql
  INSERT INTO tasks_master (title, platform_source, loop_token)
  VALUES ('Test Task', 'web', gen_random_uuid());
  
  SELECT * FROM tasks_master;
  ```

#### Backend API Tests

- [ ] **Test /api/stats**
  ```bash
  curl http://localhost:5000/api/stats
  ```
  - [ ] Returns JSON with stats

- [ ] **Test /api/tasks GET**
  ```bash
  curl http://localhost:5000/api/tasks
  ```
  - [ ] Returns array of tasks

- [ ] **Test /api/tasks POST**
  ```bash
  curl -X POST http://localhost:5000/api/tasks \
    -H "Content-Type: application/json" \
    -d '{"title":"Test","platform_source":"web"}'
  ```
  - [ ] Returns 201 Created
  - [ ] Task appears in database
  - [ ] N8N workflow triggered

#### N8N Workflow Tests

- [ ] **Test Webhook Trigger**
  ```bash
  curl -X POST YOUR_N8N_WEBHOOK_URL \
    -H "Content-Type: application/json" \
    -d '{"id":"test-123","title":"Test","platform_source":"web","loop_token":"abc-123"}'
  ```
  - [ ] Workflow executes
  - [ ] All nodes green
  - [ ] No errors

- [ ] **Test Platform Sync**
  - [ ] Task created in Notion/Trello/Asana/ClickUp
  - [ ] Loop token saved in platform
  - [ ] Mapping created in database
  - [ ] Sync event logged

#### Frontend Tests

- [ ] **Landing Page**
  - [ ] Open `frontend/index.html`
  - [ ] All sections display correctly
  - [ ] Navigation works
  - [ ] Buttons link to login

- [ ] **Login Page**
  - [ ] Form displays correctly
  - [ ] Validation works
  - [ ] Redirects to dashboard

- [ ] **Dashboard**
  - [ ] Stats display (or show 0s)
  - [ ] Activity timeline shows events
  - [ ] Platforms panel shows status

- [ ] **Create Task**
  - [ ] Form displays correctly
  - [ ] Validation works
  - [ ] Character counter updates
  - [ ] Task creation succeeds
  - [ ] Redirects to dashboard

- [ ] **Integrations**
  - [ ] Platform cards display
  - [ ] Connect button shows modal
  - [ ] Disconnect button works
  - [ ] Toast notifications appear

---

### Phase 6: End-to-End Test ⏳

- [ ] **Complete Flow Test**
  1. [ ] Open frontend in browser
  2. [ ] Navigate to Create Task
  3. [ ] Fill in task details
  4. [ ] Submit form
  5. [ ] Check backend logs (task created)
  6. [ ] Check N8N execution (workflow ran)
  7. [ ] Check platform (task appears)
  8. [ ] Check database (all tables updated)
  9. [ ] Return to dashboard (stats updated)

- [ ] **Loop Prevention Test** (if Workflow 2 active)
  1. [ ] Create task in platform directly
  2. [ ] Check N8N execution (webhook received)
  3. [ ] Check database (task created)
  4. [ ] Verify no infinite loop

- [ ] **Retry Test** (if Workflow 3 active)
  1. [ ] Simulate failed sync (disconnect platform)
  2. [ ] Check retry_queue (entry added)
  3. [ ] Wait 5 minutes
  4. [ ] Check N8N execution (retry attempted)
  5. [ ] Reconnect platform
  6. [ ] Verify retry succeeds

---

## 🎉 Setup Complete!

When all checkboxes are checked, you have:

✅ PostgreSQL database running  
✅ N8N workflows active  
✅ Backend API running  
✅ Frontend pages working  
✅ End-to-end task synchronization  
✅ Loop prevention active  
✅ Automatic retry working  

---

## 📊 Current Status

**Last Updated:** _________________

**What's Working:**
- 
- 
- 

**What's Not Working:**
- 
- 
- 

**Next Steps:**
1. 
2. 
3. 

---

## 🆘 Need Help?

### Common Issues

**Database won't connect**
- Check PostgreSQL is running
- Verify credentials are correct
- Test with: `psql -U postgres -d task_sync_hub`

**N8N workflow not triggering**
- Check workflow is Active
- Verify webhook URL in backend .env
- Test with curl command

**Platform API errors**
- Verify API keys are correct
- Check API key permissions
- Review platform API documentation

**Frontend not loading data**
- Check backend is running
- Verify API endpoints work
- Check browser console for errors

### Documentation

- **Quick Start**: `n8n-workflows/QUICK-START-GUIDE.md`
- **Database Setup**: `database/README.md`
- **N8N Workflows**: `n8n-workflows/WORKFLOW-SETUP-GUIDE.md`
- **Platform APIs**: `n8n-workflows/PLATFORM-API-SETUP.md`

---

## 🚀 You've Got This!

Take it one step at a time. Each checkbox is progress! 💪
