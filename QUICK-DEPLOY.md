# Quick Deploy Guide - Task Sync Hub

The fastest way to deploy your Task Sync Hub application.

---

## 🚀 Fastest Deployment: Render (15 minutes)

### Step 1: Push to GitHub (5 minutes)

```bash
# Navigate to project
cd C:\Users\srava\OneDrive\Desktop\N8N_SYNC_HUB\task-sync-hub

# Initialize git
git init
git add .
git commit -m "Initial commit"

# Create repo on GitHub: https://github.com/new
# Name it: task-sync-hub

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/task-sync-hub.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy Database (3 minutes)

1. Go to: https://render.com (sign up with GitHub)
2. Click **"New +"** → **"PostgreSQL"**
3. Settings:
   - Name: `task-sync-hub-db`
   - Database: `task_sync_hub`
   - Plan: **Free**
4. Click **"Create Database"**
5. **Copy "Internal Database URL"** (you'll need this)

### Step 3: Set Up Database Tables (2 minutes)

1. In Render dashboard, click your database
2. Click **"Connect"** → Copy connection command
3. Open terminal and connect:
   ```bash
   psql <paste-connection-string-here>
   ```
4. Copy and paste SQL from `task-sync-hub/database/setup.sql`
5. Copy and paste SQL from `task-sync-hub/database/add-credentials-table.sql`
6. Type `\q` to exit

**OR** use the web shell in Render dashboard.

### Step 4: Deploy Backend (3 minutes)

1. Click **"New +"** → **"Web Service"**
2. Connect GitHub repo: `task-sync-hub`
3. Settings:
   - Name: `task-sync-hub-backend`
   - Root Directory: `backend`
   - Runtime: `Python 3`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`
   - Plan: **Free**
4. Environment Variables (click "Advanced"):
   ```
   DATABASE_URL=<paste-internal-database-url>
   N8N_WEBHOOK_URL=https://chilukoti.app.n8n.cloud/webhook-test/task-sync
   FLASK_ENV=production
   DEBUG=False
   ```
5. Click **"Create Web Service"**
6. **Copy your backend URL**: `https://task-sync-hub-backend.onrender.com`

### Step 5: Update Frontend API URLs (2 minutes)

Update these 3 files with your backend URL:

**File 1: `frontend/js/dashboard.js`**
```javascript
// Line 1: Change this
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```

**File 2: `frontend/js/create-task.js`**
```javascript
// Line 1: Change this
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```

**File 3: `frontend/js/integrations.js`**
```javascript
// Line 1: Change this
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```

Commit and push:
```bash
git add .
git commit -m "Update API URLs for production"
git push origin main
```

### Step 6: Deploy Frontend (2 minutes)

1. Click **"New +"** → **"Web Service"**
2. Connect GitHub repo: `task-sync-hub`
3. Settings:
   - Name: `task-sync-hub-frontend`
   - Root Directory: `frontend`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Plan: **Free**
4. Click **"Create Web Service"**
5. **Your app is live!** 🎉

---

## ✅ Test Your Deployment

1. Visit: `https://task-sync-hub-frontend.onrender.com`
2. Login with any email
3. Create a test task
4. Check if it syncs to Notion, Trello, Asana, ClickUp

---

## 🎯 Your Live URLs

- **Frontend**: `https://task-sync-hub-frontend.onrender.com`
- **Backend API**: `https://task-sync-hub-backend.onrender.com/api`
- **Database**: Internal (managed by Render)
- **N8N**: `https://chilukoti.app.n8n.cloud`

---

## ⚠️ Important Notes

### Free Tier Limitations

**Render Free Tier**:
- Services spin down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- 750 hours/month (enough for 1 service running 24/7)
- Database: 1GB storage, 97 hours/month

**Solutions**:
1. **Upgrade to paid plan** ($7/month per service)
2. **Use a ping service** to keep services awake (e.g., UptimeRobot)
3. **Accept the cold start** (free tier is fine for demos)

### Database Persistence

Your database on Render Free tier:
- ✅ Data persists between deployments
- ✅ Automatic backups (7 days retention)
- ⚠️ Limited to 1GB storage
- ⚠️ 97 hours/month uptime

### CORS Configuration

If you get CORS errors, update `backend/app.py`:
```python
CORS(app, resources={
    r"/api/*": {
        "origins": [
            "https://task-sync-hub-frontend.onrender.com",
            "http://localhost:3000"  # For local development
        ],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
```

---

## 🐛 Troubleshooting

### Backend Not Starting

**Check logs in Render dashboard**:
- Click your backend service
- Click "Logs" tab
- Look for error messages

**Common issues**:
- Missing environment variables
- Database connection failed
- Python version mismatch

### Frontend Can't Connect to Backend

**Check**:
1. Backend URL is correct in frontend JS files
2. Backend is running (check Render dashboard)
3. CORS is configured properly

### Database Connection Failed

**Check**:
1. DATABASE_URL environment variable is set
2. Database is running (check Render dashboard)
3. Connection string format is correct

### Tasks Not Syncing to Platforms

**Check**:
1. N8N workflow is activated
2. N8N_WEBHOOK_URL is correct in backend
3. Platform API keys are configured in N8N
4. Check N8N execution logs

---

## 🎉 Success!

Your Task Sync Hub is now live and accessible from anywhere!

**Next Steps**:
1. Share your app URL with friends
2. Add a custom domain (optional)
3. Set up monitoring and alerts
4. Consider upgrading to paid tier for better performance

---

## 📚 Need More Help?

- **Full Deployment Guide**: See `DEPLOYMENT-GUIDE.md`
- **Render Docs**: https://render.com/docs
- **N8N Docs**: https://docs.n8n.io

---

**Congratulations on deploying your first SaaS application!** 🚀
