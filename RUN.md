# How to Run the Email Fraud Detection System

## Quick Start Guide

You need to run **both** the backend and frontend servers. Follow these steps:

---

## Method 1: Two Terminal Windows (Recommended)

### Terminal 1 - Start Backend Server:

```bash
cd backend
npm start
```

**Expected Output:**
```
Server running on port 3001
```

✅ **Keep this terminal window open** - the backend needs to keep running.

---

### Terminal 2 - Start Frontend Server:

**Open a NEW terminal window** (keep Terminal 1 running), then:

```bash
cd Frontend
npm run dev
```

**Expected Output:**
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

✅ **Keep this terminal window open** - the frontend needs to keep running.

---

### Step 3: Open in Browser

Open your browser and go to:
**http://localhost:5173**

You should see the Email Fraud Detection System interface!

---

## Method 2: Background Process (Advanced)

If you want to run both in one terminal, you can run one in the background:

### Start Backend in Background:

```bash
cd backend
npm start &
```

### Start Frontend:

```bash
cd Frontend
npm run dev
```

---

## Method 3: Using npm scripts (if you create them)

You can create scripts to run both simultaneously, but you'll need to use a tool like `concurrently` or `npm-run-all`.

---

## Verification Steps

### 1. Check Backend is Running:

In a **new terminal**, test the backend:

```bash
curl http://localhost:3001/api/health
```

**Expected Response:**
```json
{"status":"OK","message":"Server is running","timestamp":"2024-..."}
```

### 2. Check Frontend is Running:

Open browser: **http://localhost:5173**

You should see:
- ✅ "Backend connected. Ready to load dataset." (if backend is running)
- ⚠️ "Backend not reachable..." (if backend is NOT running)

---

## Troubleshooting

### Backend Won't Start

**Problem:** Port 3001 already in use

**Solution:**
```bash
# Check what's using port 3001
lsof -i :3001

# Or use a different port
cd backend
PORT=3002 npm start
```

Then update frontend `EmailFraudDetector.jsx` to use port 3002.

---

### Frontend Won't Start

**Problem:** Port 5173 already in use

**Solution:** Vite will automatically use the next available port (5174, 5175, etc.). Check the terminal output for the actual port.

---

### "Network Error" in Browser

**Symptoms:** Frontend shows "Backend not reachable"

**Solutions:**
1. ✅ Make sure backend is running (check Terminal 1)
2. ✅ Verify backend is on port 3001
3. ✅ Check browser console for detailed errors
4. ✅ Try: `curl http://localhost:3001/api/health` to test backend

---

## Complete Example (Step by Step)

### First Time Setup:

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Install frontend dependencies
cd ../Frontend
npm install
```

### Running the Application:

**Terminal 1:**
```bash
cd backend
npm start
# Wait for: "Server running on port 3001"
```

**Terminal 2:**
```bash
cd Frontend
npm run dev
# Wait for: "Local: http://localhost:5173/"
```

**Browser:**
- Open: http://localhost:5173
- Click "Load Dataset" or "Train Model"
- Should work! ✅

---

## Stopping the Servers

### To Stop Backend:
- Go to Terminal 1
- Press `Ctrl + C` (or `Cmd + C` on Mac)

### To Stop Frontend:
- Go to Terminal 2
- Press `Ctrl + C` (or `Cmd + C` on Mac)

---

## Summary

1. **Terminal 1:** `cd backend && npm start` → Port 3001
2. **Terminal 2:** `cd Frontend && npm run dev` → Port 5173
3. **Browser:** Open http://localhost:5173

That's it! 🚀


