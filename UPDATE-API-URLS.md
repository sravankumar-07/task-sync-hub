# Update API URLs for Production

After deploying your backend to Render, you need to update the API URLs in your frontend code.

---

## 📝 Your Backend URL

After Step 6, your backend URL will be something like:
```
https://task-sync-hub-backend.onrender.com
```

**Write it here**: ___________________________________

---

## 🔧 Files to Update

You need to update **3 files** in the frontend:

### **File 1: `frontend/js/dashboard.js`**

**Find this line** (around line 12-15):
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

**Replace with**:
```javascript
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```
*(Use YOUR actual backend URL)*

---

### **File 2: `frontend/js/create-task.js`**

**Find this line** (around line 12-15):
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

**Replace with**:
```javascript
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```
*(Use YOUR actual backend URL)*

---

### **File 3: `frontend/js/integrations.js`**

**Find this line** (around line 12-15):
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

**Replace with**:
```javascript
const API_BASE_URL = 'https://task-sync-hub-backend.onrender.com/api';
```
*(Use YOUR actual backend URL)*

---

## 💾 Commit and Push Changes

After updating all 3 files:

```bash
# Navigate to project
cd C:\Users\srava\OneDrive\Desktop\N8N_SYNC_HUB\task-sync-hub

# Add changes
git add frontend/js/dashboard.js frontend/js/create-task.js frontend/js/integrations.js

# Commit
git commit -m "Update API URLs for production deployment"

# Push to GitHub
git push origin main
```

---

## ✅ Verification

After pushing, check that:
- [ ] All 3 files updated with correct backend URL
- [ ] URL ends with `/api`
- [ ] URL uses `https://` not `http://`
- [ ] Changes committed and pushed to GitHub

---

**Next**: Proceed to Step 8 to deploy the frontend!
