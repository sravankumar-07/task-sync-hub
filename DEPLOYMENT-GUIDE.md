# Task Sync Hub - Deployment Guide

This guide will help you deploy your Task Sync Hub application to production.

---

## 📋 Table of Contents

1. [Deployment Options](#deployment-options)
2. [Prerequisites](#prerequisites)
3. [Option 1: Deploy to Render (Recommended for Beginners)](#option-1-deploy-to-render)
4. [Option 2: Deploy to Railway](#option-2-deploy-to-railway)
5. [Option 3: Deploy to Heroku](#option-3-deploy-to-heroku)
6. [Option 4: Deploy to AWS/DigitalOcean (Advanced)](#option-4-deploy-to-awsdigitalocean)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Deployment Options

| Platform | Difficulty | Free Tier | Best For |
|----------|-----------|-----------|----------|
| **Render** | Easy | ✅ Yes | Beginners, quick deployment |
| **Railway** | Easy | ✅ Yes ($5 credit) | Modern deployment |
| **Heroku** | Medium | ⚠️ Limited | Established platform |
| **AWS/DigitalOcean** | Hard | ⚠️ Paid | Full control, scalability |

**Recommendation**: Start with **Render** - it's free, beginner-friendly, and perfect for your project.

---

## ✅ Prerequisites

Before deploying, ensure you have:

- [x] GitHub account (to host your code)
- [x] N8N Cloud account (already set up)
- [x] Platform API keys (Notion, Trello, Asana, ClickUp)
- [x] Working local application

---

## 🚀 Option 1: Deploy to Render (Recommended)

Render offers free hosting for web services and PostgreSQL databases.

### Step 1: Prepare Your Code for Deployment

#### 1.1 Create `.gitignore` file

```bash
# Create .gitignore in project root
cd C:\Users\srava\OneDrive\Desktop\N8N_SYNC_HUB\task-sync-hub
```

Create `.gitignore`:
```
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
ENV/

# Environment variables
.env
*.env
!.env.example

# Node
node_modules/
npm-debug.log*
package-lock.json

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Database
*.db
*.sqlite
```

#### 1.2 Create `requirements.txt` for backend

Already exists at `task-sync-hub/backend/requirements.txt`

#### 1.3 Create `runtime.txt` for Python version

Create `task-sync-hub/backend/runtime.txt`:
```
python-3.11.0
```

#### 1.4 Update backend to use environment variables

Your backend already uses environment variables from `.env` file. Good!

### Step 2: Push Code to GitHub

#### 2.1 Initialize Git repository

```bash
cd C:\Users\srava\OneDrive\Desktop\N8N_SYNC_HUB\task-sync-hub
git init
git add .
git commit -m "Initial commit - Task Sync Hub"
```

#### 2.2 Create GitHub repository

1. Go to: https://github.com/new
2. Repository name: `task-sync-hub`
3. Description: "Multi-platform task synchronization SaaS application"
4. Visibility: **Private** (recommended) or Public
5. Click **"Create repository"**

#### 2.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/task-sync-hub.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy Backend to Render

#### 3.1 Create Render account

1. Go to: https://render.com
2. Sign up with GitHub
3. Authorize Render to access your repositories

#### 3.2 Create PostgreSQL Database

1. Click **"New +"** → **"PostgreSQL"**
2. Settings:
   - **Name**: `task-sync-hub-db`
   - **Database**: `task_sync_hub`
   - **User**: `postgres` (auto-generated)
   - **Region**: Choose closest to you
   - **Plan**: **Free**
3. Click **"Create Database"**
4. Wait 2-3 minutes for database to be ready
5. **Copy the "Internal Database URL"** (starts with `postgresql://`)

#### 3.3 Create Web Service for Backend

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository: `task-sync-hub`
3. Settings:
   - **Name**: `task-sync-hub-backend`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
   - **Plan**: **Free**

4. **Environment Variables** (click "Advanced" → "Add Environment Variable"):
   ```
   DB_HOST=<from Internal Database URL>
   DB_PORT=5432
   DB_NAME=task_sync_hub
   DB_USER=<from Internal Database URL>
   DB_PASSWORD=<from Internal Database URL>
   N8N_WEBHOOK_URL=https://chilukoti.app.n8n.cloud/webhook-test/task-sync
   FLASK_ENV=production
   ```

5. Click **"Create Web Service"**
6. Wait 5-10 minutes for deployment
7. **Copy your backend URL**: `https://task-sync-hub-backend.onrender.com`

#### 3.4 Set up Database Tables

1. Go to your database in Render dashboard
2. Click **"Connect"** → **"External Connection"**
3. Use a PostgreSQL client (like pgAdmin or DBeaver) to connect
4. Run your database setup scripts:
   - `task-sync-hub/database/setup.sql`
   - `task-sync-hub/database/add-credentials-table.sql`

**OR** use Render's built-in shell:
1. Click **"Shell"** tab in database dashboard
2. Copy and paste SQL from setup files

### Step 4: Deploy Frontend to Render

#### 4.1 Create Web Service for Frontend

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository: `task-sync-hub`
3. Settings:
   - **Name**: `task-sync-hub-frontend`
   - **Region**: Same as backend
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: **Free**

4. **Environment Variables**:
   ```
   API_BASE_URL=https://task-sync-hub-backend.onrender.com/api
   PORT=3000
   ```

5. Click **"Create Web Service"**
6. Wait 5-10 minutes for deployment
7. **Copy your frontend URL**: `https://task-sync-hub-frontend.onrender.com`

### Step 5: Update Frontend API URLs

Update all API calls in your frontend to use the production backend URL.

#### 5.1 Update `dashboard.js`

Find and replace `http://localhost:5000/api` with your backend URL:
```javascript
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```

#### 5.2 Update `create-task.js`

Same replacement in create-task.js

#### 5.3 Update `integrations.js`

Same replacement in integrations.js

#### 5.4 Commit and push changes

```bash
git add .
git commit -m "Update API URLs for production"
git push origin main
```

Render will automatically redeploy your frontend.

### Step 6: Test Your Deployment

1. **Visit your frontend**: `https://task-sync-hub-frontend.onrender.com`
2. **Test login**: Enter any email and password
3. **Test dashboard**: Should load statistics
4. **Create a task**: Should sync to all platforms
5. **Check integrations**: Should show platform status

---

## 🚂 Option 2: Deploy to Railway

Railway is another beginner-friendly platform with $5 free credit.

### Step 1: Create Railway Account

1. Go to: https://railway.app
2. Sign up with GitHub
3. Authorize Railway

### Step 2: Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Choose `task-sync-hub`

### Step 3: Add PostgreSQL Database

1. Click **"+ New"** → **"Database"** → **"PostgreSQL"**
2. Railway automatically creates and connects the database
3. Copy connection details from **"Variables"** tab

### Step 4: Configure Backend Service

1. Click on your backend service
2. **Settings** → **Root Directory**: `backend`
3. **Variables** tab → Add:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   N8N_WEBHOOK_URL=https://chilukoti.app.n8n.cloud/webhook-test/task-sync
   ```
4. **Deploy**

### Step 5: Configure Frontend Service

1. Add new service from same repo
2. **Settings** → **Root Directory**: `frontend`
3. **Variables** tab → Add:
   ```
   API_BASE_URL=<your-backend-url>/api
   ```
4. **Deploy**

### Step 6: Set Up Database

Use Railway's built-in PostgreSQL client to run your SQL scripts.

---

## 🎈 Option 3: Deploy to Heroku

Heroku is a well-established platform but has limited free tier.

### Step 1: Install Heroku CLI

```bash
# Download from: https://devcenter.heroku.com/articles/heroku-cli
# Or use npm:
npm install -g heroku
```

### Step 2: Login to Heroku

```bash
heroku login
```

### Step 3: Create Heroku Apps

```bash
# Backend
cd task-sync-hub/backend
heroku create task-sync-hub-backend

# Frontend
cd ../frontend
heroku create task-sync-hub-frontend
```

### Step 4: Add PostgreSQL

```bash
cd ../backend
heroku addons:create heroku-postgresql:mini
```

### Step 5: Set Environment Variables

```bash
heroku config:set N8N_WEBHOOK_URL=https://chilukoti.app.n8n.cloud/webhook-test/task-sync
```

### Step 6: Deploy

```bash
# Backend
cd backend
git push heroku main

# Frontend
cd ../frontend
git push heroku main
```

---

## 🌐 Option 4: Deploy to AWS/DigitalOcean (Advanced)

For advanced users who want full control.

### AWS Deployment

1. **EC2 Instance**: Ubuntu 22.04 LTS
2. **RDS**: PostgreSQL database
3. **S3**: Static file hosting (optional)
4. **Route 53**: Domain management
5. **Certificate Manager**: SSL certificates

### DigitalOcean Deployment

1. **Droplet**: Ubuntu 22.04 LTS ($6/month)
2. **Managed Database**: PostgreSQL ($15/month)
3. **App Platform**: Alternative to manual setup

### Setup Steps (General)

1. **Provision server** (EC2/Droplet)
2. **Install dependencies**:
   ```bash
   sudo apt update
   sudo apt install python3 python3-pip nodejs npm postgresql nginx
   ```
3. **Clone repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/task-sync-hub.git
   ```
4. **Set up backend**:
   ```bash
   cd task-sync-hub/backend
   pip3 install -r requirements.txt
   gunicorn app:app --bind 0.0.0.0:5000
   ```
5. **Set up frontend**:
   ```bash
   cd ../frontend
   npm install
   node server.js
   ```
6. **Configure Nginx** as reverse proxy
7. **Set up SSL** with Let's Encrypt
8. **Configure systemd** for auto-restart

---

## 🔧 Post-Deployment Configuration

### 1. Update N8N Webhook URL (if needed)

If your backend URL changed, update N8N:
1. Go to N8N workflow
2. Update webhook trigger URL
3. Save and activate

### 2. Update CORS Settings

In `backend/app.py`, update CORS origins:
```python
CORS(app, resources={
    r"/api/*": {
        "origins": ["https://task-sync-hub-frontend.onrender.com"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
```

### 3. Set Up Custom Domain (Optional)

#### For Render:
1. Go to service settings
2. Click **"Custom Domain"**
3. Add your domain (e.g., `app.yourdomain.com`)
4. Update DNS records as instructed

#### For Railway:
1. Go to service settings
2. Click **"Domains"**
3. Add custom domain
4. Update DNS records

### 4. Enable HTTPS

Most platforms (Render, Railway, Heroku) provide free SSL certificates automatically.

### 5. Set Up Monitoring

- **Render**: Built-in metrics and logs
- **Railway**: Built-in observability
- **Heroku**: Use add-ons like Papertrail

---

## 🐛 Troubleshooting

### Backend Not Starting

**Check logs**:
```bash
# Render: Click "Logs" tab
# Railway: Click "Deployments" → View logs
# Heroku: heroku logs --tail
```

**Common issues**:
- Missing environment variables
- Database connection failed
- Port binding issues

### Frontend Can't Connect to Backend

**Check**:
1. Backend URL is correct in frontend code
2. CORS is configured properly
3. Backend is running and accessible

### Database Connection Failed

**Check**:
1. Database credentials are correct
2. Database is running
3. Network connectivity (firewall rules)

### N8N Webhook Not Triggering

**Check**:
1. N8N webhook URL is correct in backend `.env`
2. N8N workflow is activated
3. Backend can reach N8N (no firewall blocking)

---

## 📊 Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] Database created and tables set up
- [ ] Environment variables configured
- [ ] API URLs updated in frontend
- [ ] CORS configured for production
- [ ] N8N webhook URL updated
- [ ] Platform integrations tested
- [ ] Custom domain configured (optional)
- [ ] SSL certificate enabled
- [ ] Monitoring set up

---

## 🎉 Success!

Once deployed, your Task Sync Hub will be accessible at:
- **Frontend**: `https://your-frontend-url.com`
- **Backend API**: `https://your-backend-url.com/api`

Share your app with others and start syncing tasks across platforms! 🚀

---

## 📚 Additional Resources

- **Render Docs**: https://render.com/docs
- **Railway Docs**: https://docs.railway.app
- **Heroku Docs**: https://devcenter.heroku.com
- **N8N Docs**: https://docs.n8n.io
- **PostgreSQL Docs**: https://www.postgresql.org/docs

---

**Need Help?** Check the troubleshooting section or review deployment logs for error messages.
