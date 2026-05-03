# Task Sync Hub 🚀

A multi-platform task synchronization SaaS application that automatically syncs tasks across Notion, Trello, Asana, and ClickUp.

![Task Sync Hub](https://img.shields.io/badge/status-active-success.svg)
![Python](https://img.shields.io/badge/python-3.11-blue.svg)
![Flask](https://img.shields.io/badge/flask-2.3-green.svg)
![React](https://img.shields.io/badge/react-18-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-18-blue.svg)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

- **Multi-Platform Sync**: Automatically sync tasks across 4 platforms
  - 📝 Notion
  - 📋 Trello
  - ✅ Asana
  - 🎯 ClickUp

- **Real-Time Dashboard**: View task statistics and sync activity
- **Loop Prevention**: Intelligent loop detection prevents infinite sync cycles
- **Automatic Retry**: Failed syncs are automatically retried with exponential backoff
- **Platform Management**: Easy connect/disconnect for each platform
- **Audit Trail**: Complete history of all sync operations

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **JavaScript ES6+** - Modern JavaScript features
- **React 18** - UI components (loaded via CDN)
- **Babel** - JSX transformation (browser-based)

### Backend
- **Python 3.11** - Core language
- **Flask 2.3** - Web framework
- **psycopg2** - PostgreSQL adapter
- **Gunicorn** - Production WSGI server

### Database
- **PostgreSQL 18** - Relational database
- 5 tables: tasks_master, task_mappings, sync_events, retry_queue, platform_credentials

### Automation
- **N8N Cloud** - Workflow automation
- 3 workflows: Task Sync, Loop Prevention, Retry Processing

---

## 🏗️ Architecture

```
┌─────────────┐
│   Browser   │
│  (React UI) │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│   Frontend  │      │   Backend    │
│   (Node.js) │─────▶│   (Flask)    │
│   Port 3000 │      │   Port 5000  │
└─────────────┘      └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  PostgreSQL  │
                     │   Database   │
                     └──────┬───────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  N8N Cloud   │
                     │  Automation  │
                     └──────┬───────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
   ┌────────┐          ┌────────┐         ┌────────┐
   │ Notion │          │ Trello │         │ Asana  │
   └────────┘          └────────┘         └────────┘
                            ▼
                       ┌────────┐
                       │ClickUp │
                       └────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.9 or higher
- Node.js 16 or higher
- PostgreSQL 14 or higher
- N8N Cloud account
- Platform API keys (Notion, Trello, Asana, ClickUp)

### Local Installation

#### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/task-sync-hub.git
cd task-sync-hub
```

#### 2. Set up PostgreSQL database

```bash
# Create database
psql -U postgres
CREATE DATABASE task_sync_hub;
\q

# Run setup scripts
cd database
psql -U postgres -d task_sync_hub -f setup.sql
psql -U postgres -d task_sync_hub -f add-credentials-table.sql
```

#### 3. Configure backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=task_sync_hub
# DB_USER=postgres
# DB_PASSWORD=your_password
# N8N_WEBHOOK_URL=your_n8n_webhook_url
```

#### 4. Configure frontend

```bash
cd ../frontend

# Install dependencies
npm install
```

#### 5. Set up N8N workflows

Follow the guide in `n8n-workflows/N8N-CONFIGURATION-GUIDE.md`

#### 6. Run the application

**Terminal 1 - Backend:**
```bash
cd backend
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
node server.js
```

#### 7. Access the application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## 🌐 Deployment

### Quick Deploy (15 minutes)

See `QUICK-DEPLOY.md` for the fastest deployment to Render.

### Full Deployment Guide

See `DEPLOYMENT-GUIDE.md` for detailed deployment instructions for:
- Render (Recommended)
- Railway
- Heroku
- AWS/DigitalOcean

---

## 📚 API Documentation

### Base URL
```
Local: http://localhost:5000/api
Production: https://your-backend-url.com/api
```

### Endpoints

#### Health Check
```http
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "message": "Task Sync Hub API is running",
  "timestamp": "2026-05-03T12:00:00"
}
```

#### Get Dashboard Statistics
```http
GET /api/stats
```

**Response:**
```json
{
  "total_tasks": 42,
  "synced_today": 15,
  "active_platforms": 4,
  "failed_syncs": 2
}
```

#### Get Tasks
```http
GET /api/tasks
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Task title",
    "description": "Task description",
    "status": "To Do",
    "priority": "High",
    "due_date": "2026-05-10T00:00:00",
    "platform_source": "web",
    "created_at": "2026-05-03T12:00:00",
    "updated_at": "2026-05-03T12:00:00",
    "loop_token": "uuid"
  }
]
```

#### Create Task
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "New task",
  "description": "Task description",
  "status": "To Do",
  "priority": "Medium",
  "due_date": "2026-05-10"
}
```

**Response:**
```json
{
  "id": "uuid",
  "message": "Task created successfully",
  "loop_token": "uuid"
}
```

#### Get Sync Events
```http
GET /api/events
```

**Response:**
```json
[
  {
    "id": 1,
    "canonical_task_id": "uuid",
    "event_type": "create",
    "source_platform": "web",
    "target_platform": "notion",
    "status": "success",
    "error_message": null,
    "created_at": "2026-05-03T12:00:00"
  }
]
```

#### Get Integration Status
```http
GET /api/integrations
```

**Response:**
```json
[
  {
    "platform_name": "notion",
    "connected": true,
    "task_count": 10
  },
  {
    "platform_name": "trello",
    "connected": true,
    "task_count": 8
  }
]
```

#### Connect Integration
```http
POST /api/integrations/connect
Content-Type: application/json

{
  "platform_name": "notion",
  "api_key": "your_api_key"
}
```

**Response:**
```json
{
  "message": "Notion connected successfully",
  "platform": "notion"
}
```

#### Disconnect Integration
```http
POST /api/integrations/disconnect
Content-Type: application/json

{
  "platform_name": "notion"
}
```

**Response:**
```json
{
  "message": "Notion disconnected successfully",
  "platform": "notion"
}
```

---

## 📁 Project Structure

```
task-sync-hub/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── config.py              # Configuration settings
│   ├── database.py            # Database connection and queries
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example          # Environment variables template
│   ├── runtime.txt           # Python version for deployment
│   └── Procfile              # Heroku deployment config
│
├── frontend/
│   ├── index.html            # Landing page
│   ├── login.html            # Login page
│   ├── dashboard.html        # Dashboard page
│   ├── create-task.html      # Task creation page
│   ├── integrations.html     # Integrations management
│   ├── server.js             # Node.js Express server
│   ├── package.json          # Node dependencies
│   ├── css/
│   │   ├── global.css        # Global styles
│   │   ├── landing.css       # Landing page styles
│   │   └── dashboard.css     # Dashboard styles
│   └── js/
│       ├── dashboard.js      # Dashboard React component
│       ├── create-task.js    # Create task React component
│       └── integrations.js   # Integrations React component
│
├── database/
│   ├── setup.sql             # Database schema
│   ├── add-credentials-table.sql  # Credentials table
│   ├── create-database.ps1   # Database creation script
│   └── README.md             # Database documentation
│
├── n8n-workflows/
│   ├── N8N-CONFIGURATION-GUIDE.md     # N8N setup guide
│   ├── PLATFORM-API-SETUP.md          # Platform API setup
│   ├── WORKFLOW-SETUP-GUIDE.md        # Workflow configuration
│   ├── NOTION-INTEGRATION-FIX.md      # Notion troubleshooting
│   └── QUICK-START-GUIDE.md           # Quick start guide
│
├── .gitignore                # Git ignore rules
├── README.md                 # This file
├── DEPLOYMENT-GUIDE.md       # Full deployment guide
├── QUICK-DEPLOY.md           # Quick deployment guide
└── SETUP-CHECKLIST.md        # Setup checklist

```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- **N8N** - Workflow automation platform
- **Notion, Trello, Asana, ClickUp** - Platform APIs
- **Flask** - Python web framework
- **React** - UI library
- **PostgreSQL** - Database system

---

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

## 🎯 Roadmap

- [ ] User authentication and authorization
- [ ] Task editing and deletion
- [ ] Real-time sync updates (WebSockets)
- [ ] Email notifications
- [ ] Task filtering and search
- [ ] Bulk operations
- [ ] Mobile app
- [ ] API rate limiting
- [ ] Caching layer
- [ ] Analytics dashboard

---

**Built with ❤️ by [Your Name]**

⭐ Star this repo if you find it helpful!
