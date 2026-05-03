# Task Sync Hub - Backend API

Flask-based REST API for Task Sync Hub SaaS application.

## Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
cd task-sync-hub/backend
pip install -r requirements.txt
```

### Step 2: Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Edit `.env` and update these values:
   - `DB_PASSWORD`: Your PostgreSQL password
   - `N8N_WEBHOOK_URL`: Your N8N webhook URL (from N8N workflow)

### Step 3: Run the Server

```bash
python app.py
```

The API will start on: **http://localhost:5000**

---

## API Endpoints

### Health Check
```
GET /api/health
```
Returns API status

### Dashboard Stats
```
GET /api/stats
```
Returns: `{ total_tasks, synced_today, active_platforms, failed_syncs }`

### Get Tasks
```
GET /api/tasks
```
Returns: Array of 20 most recent tasks

### Create Task
```
POST /api/tasks
Content-Type: application/json

{
  "title": "Task title",
  "description": "Task description",
  "status": "To Do",
  "priority": "High",
  "due_date": "2024-12-31T00:00:00",
  "platform_source": "web"
}
```
Returns: `{ id, message, loop_token }`

### Get Sync Events
```
GET /api/events
```
Returns: Array of 50 most recent sync events

### Get Integrations
```
GET /api/integrations
```
Returns: Array of platform statuses

### Connect Integration
```
POST /api/integrations/connect
Content-Type: application/json

{
  "platform": "notion",
  "api_key": "your-api-key"
}
```

### Disconnect Integration
```
POST /api/integrations/disconnect
Content-Type: application/json

{
  "platform": "notion"
}
```

---

## Testing the API

### Using curl (PowerShell)

**Test health check:**
```bash
curl http://localhost:5000/api/health
```

**Get stats:**
```bash
curl http://localhost:5000/api/stats
```

**Create a task:**
```bash
curl -X POST http://localhost:5000/api/tasks -H "Content-Type: application/json" -d '{\"title\":\"Test Task\",\"platform_source\":\"web\"}'
```

**Get tasks:**
```bash
curl http://localhost:5000/api/tasks
```

---

## Project Structure

```
backend/
├── app.py              # Main Flask application
├── config.py           # Configuration and environment variables
├── database.py         # Database connection and queries
├── requirements.txt    # Python dependencies
├── .env.example        # Environment variables template
├── .env                # Your actual environment variables (create this)
└── README.md           # This file
```

---

## Troubleshooting

### Database Connection Error

**Problem:** `psycopg2.OperationalError: could not connect to server`

**Solution:**
1. Check PostgreSQL is running
2. Verify credentials in `.env` file
3. Test connection: `psql -U postgres -d task_sync_hub`

### N8N Webhook Not Triggering

**Problem:** Tasks created but not syncing to platforms

**Solution:**
1. Check `N8N_WEBHOOK_URL` in `.env` is correct
2. Verify N8N workflow is active
3. Check N8N execution logs

### CORS Errors

**Problem:** Frontend can't connect to API

**Solution:**
1. Check `FRONTEND_URL` in `.env`
2. Verify Flask-CORS is installed
3. Check browser console for specific error

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure `.env` file
3. ✅ Run the server
4. ✅ Test endpoints with curl
5. ✅ Connect frontend to backend
6. ✅ Test end-to-end flow

---

## Production Deployment

For production deployment:

1. Set `FLASK_DEBUG=False` in `.env`
2. Use a production WSGI server (gunicorn, uwsgi)
3. Set up HTTPS
4. Use environment variables instead of `.env` file
5. Enable database connection pooling
6. Add rate limiting
7. Add authentication/authorization

---

## Support

If you encounter issues:
1. Check the console output for error messages
2. Verify database connection
3. Test N8N webhook manually
4. Check `.env` configuration

