# Network Error Debugging Guide

## Quick Diagnosis Steps

### Step 1: Verify Backend is Running

Open a terminal and check if the backend is running:

```bash
# Check if port 5000 is in use
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Or test the health endpoint
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "Server is running",
  "timestamp": "2024-..."
}
```

**If you get "Connection refused":**
- The backend is NOT running
- Start it: `cd backend && npm start`

### Step 2: Check Frontend Console

1. Open your browser's Developer Tools (F12 or Cmd+Option+I)
2. Go to the **Console** tab
3. Look for connection messages:
   - ✅ `Backend connection successful` = Good!
   - ❌ `Backend connection failed` = Backend not running

### Step 3: Check Network Tab

1. Open Developer Tools → **Network** tab
2. Click "Load Dataset" or "Train Model"
3. Look for the API request:
   - **Red/Error**: Connection failed
   - **Status 200**: Success
   - **CORS Error**: See CORS section below

## Common Issues & Solutions

### Issue 1: Backend Not Running

**Symptoms:**
- Network Error in console
- Status shows "⚠️ Backend not reachable"

**Solution:**
```bash
cd backend
npm start
```

You should see: `Server running on port 5000`

### Issue 2: CORS Error

**Symptoms:**
- Browser console shows: `Access to XMLHttpRequest blocked by CORS policy`
- Network tab shows status `(blocked: CORS)`

**Solution:**
The backend has been updated with proper CORS configuration. If you still see errors:

1. **Verify backend CORS config** in `backend/server.js`:
   ```javascript
   app.use(cors({
     origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
     credentials: true,
   }));
   ```

2. **Restart the backend server** after any changes:
   ```bash
   # Stop backend (Ctrl+C)
   cd backend
   npm start  # Restart
   ```

3. **Alternative: Use Vite Proxy** (Recommended)
   - The proxy is already configured in `vite.config.js`
   - To use it, update `EmailFraudDetector.jsx`:
     ```javascript
     // Change this line:
     const API_BASE = import.meta.env.DEV ? '' : '';
     // This will use the proxy instead of direct connection
     ```

### Issue 3: Wrong Port or URL

**Symptoms:**
- Network error but backend seems to be running
- Requests going to wrong URL

**Solution:**
1. Check what port your frontend is actually using:
   - Look in terminal where you ran `npm run dev`
   - Usually `http://localhost:5173` but could be different

2. Verify the API_BASE in browser console:
   ```javascript
   // Open browser console and type:
   console.log('API Base:', 'http://localhost:5000')
   ```

3. Test the backend directly:
   ```bash
   curl http://localhost:5000/api/health
   ```

### Issue 4: Backend Running but Not Responding

**Symptoms:**
- Backend process is running
- But API calls timeout or fail

**Solution:**
1. Check backend logs for errors
2. Test Python execution:
   ```bash
   curl http://localhost:5000/api/test-pythonshell
   ```

3. Verify Python dependencies:
   ```bash
   python --version  # Should be 3.7+
   pip list | grep -E "pandas|numpy|scikit-learn"
   ```

## Using Vite Proxy (Alternative Approach)

If CORS continues to be an issue, you can use Vite's built-in proxy:

1. **The proxy is already configured** in `Frontend/vite.config.js`

2. **Update frontend to use proxy**:
   In `Frontend/src/components/EmailFraudDetector.jsx`, change:
   ```javascript
   // Current (direct connection):
   const API_BASE = import.meta.env.DEV 
     ? 'http://localhost:5000'  // Direct connection
     : '';

   // To use proxy (remove the base URL):
   const API_BASE = '';  // Uses Vite proxy
   ```

3. **Restart frontend dev server**:
   ```bash
   # Stop frontend (Ctrl+C)
   cd Frontend
   npm run dev  # Restart
   ```

With the proxy, all `/api/*` requests will be forwarded to `http://localhost:5000` automatically, avoiding CORS issues.

## Testing Backend Endpoints Directly

Test each endpoint to isolate the problem:

```bash
# 1. Health check
curl http://localhost:5000/api/health

# 2. Test Python execution
curl http://localhost:5000/api/test-pythonshell

# 3. Test load dataset
curl -X POST http://localhost:5000/api/load-dataset \
  -H "Content-Type: application/json" \
  -d '{"filepath": "sample"}'

# 4. Test train model (this takes longer)
curl -X POST http://localhost:5000/api/train-model
```

## Expected Behavior

### ✅ Everything Working:
- Backend shows: `Server running on port 5000`
- Frontend console shows: `✅ Backend connection successful`
- Status bar shows: `Backend connected. Ready to load dataset.`
- Network tab shows successful API calls (status 200)

### ❌ Common Error Messages:

1. **"Network Error"** → Backend not running
2. **"CORS policy blocked"** → CORS configuration issue
3. **"ECONNREFUSED"** → Backend not running or wrong port
4. **"Timeout"** → Python script taking too long or hanging

## Still Having Issues?

1. **Check all processes are running:**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start
   
   # Terminal 2 - Frontend  
   cd Frontend && npm run dev
   ```

2. **Check browser console** for detailed error messages

3. **Check backend terminal** for Python errors

4. **Verify file structure** - make sure you're in the project root

5. **Try clearing browser cache** and hard refresh (Cmd+Shift+R / Ctrl+Shift+R)

