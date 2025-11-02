# Email Fraud Detection System

A full-stack web application that uses machine learning to detect fraudulent and suspicious emails. The system combines a Python-based ML model (using scikit-learn) with a React frontend and Node.js backend.

## Features

- 🔍 **ML-based Fraud Detection**: Uses TF-IDF vectorization and Logistic Regression for email classification
- 🚨 **Enhanced Rule-based Detection**: Additional pattern matching for common fraud indicators
- 📊 **Training Accuracy Metrics**: View training and testing accuracy after model training
- 💻 **Modern UI**: Beautiful React frontend with Tailwind CSS
- 🔄 **Real-time Analysis**: Instant email fraud detection with confidence scores

## Project Structure

```
Email-Fraud-Detection-System/
├── backend/              # Node.js Express server
│   ├── ml/              # Python ML scripts
│   │   ├── email_fraud_detector.py
│   │   └── test_training.py
│   ├── datasets/        # Dataset storage
│   ├── server.js        # Express API server
│   └── requirements.txt # Python dependencies
├── Frontend/            # React + Vite frontend
│   └── src/
│       ├── components/
│       │   └── EmailFraudDetector.jsx
│       └── App.jsx
└── datasets/            # Root datasets folder
```

## Prerequisites

Before running this project, ensure you have the following installed:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **Python** (v3.7 or higher) - [Download](https://www.python.org/)
3. **npm** or **yarn** (comes with Node.js)

## Installation & Setup

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Python Dependencies

```bash
# Install Python packages
pip install -r requirements.txt

# Or if you're using Python 3 specifically:
pip3 install -r requirements.txt
```

**Note**: If you encounter permission errors, use:
- `pip install --user -r requirements.txt` (Linux/Mac)
- Or use a virtual environment (recommended):
  ```bash
  python -m venv venv
  source venv/bin/activate  # On Windows: venv\Scripts\activate
  pip install -r requirements.txt
  ```

### Step 3: Install Frontend Dependencies

```bash
cd ../Frontend
npm install
```

## Running the Project

**📖 For detailed step-by-step instructions, see [RUN.md](./RUN.md)**

### Quick Start:

You need **TWO terminal windows** to run both servers:

#### Terminal 1 - Backend Server:
```bash
cd backend
npm start
```
✅ Backend runs on **http://localhost:3001**

#### Terminal 2 - Frontend Server:
```bash
cd Frontend
npm run dev
```
✅ Frontend runs on **http://localhost:5173**

#### Open Browser:
Navigate to **http://localhost:5173** to use the application!

---

### Important Notes:

- ⚠️ **Port 5000 is used by macOS ControlCenter** - Backend uses port **3001** instead
- 🔄 **Keep both terminals open** - Both servers need to keep running
- ✅ **Backend must be running first** before using the frontend

See [RUN.md](./RUN.md) for troubleshooting and detailed instructions.

## Usage

1. **Open the Application**: Navigate to `http://localhost:5173` in your browser

2. **Load Dataset** (Optional):
   - Enter a path to your CSV dataset file (must have 'text' and 'label' columns)
   - Or click "Use Sample" to use built-in sample data
   - Click "Load Dataset"

3. **Train the Model**:
   - Click "Train Model" button
   - Wait for training to complete (usually takes a few seconds)
   - View training and testing accuracy metrics

4. **Analyze Emails**:
   - Enter email text in the textarea
   - Click "Check for Illegal Content"
   - View the detection results with confidence scores and detailed reasons

## Dataset Format

If you want to use your own dataset, the CSV file should have:
- A column containing email text (named 'text', 'content', or 'message')
- A column containing labels (named 'label', 'target', 'spam', or 'fraud')
  - `1` = Fraudulent
  - `0` = Legitimate

Example CSV:
```csv
text,label
"Congratulations! You've won $1000!",1
"Hi John, meeting at 3 PM today",0
```

Place your dataset in the `datasets/` folder or provide the full path.

## API Endpoints

The backend provides the following endpoints:

- `GET /api/health` - Health check
- `GET /api/test-pythonshell` - Test Python execution
- `POST /api/load-dataset` - Load training dataset
  ```json
  { "filepath": "emails.csv" }
  ```
- `POST /api/train-model` - Train the ML model
- `POST /api/predict` - Predict if email is fraudulent
  ```json
  { "emailText": "Your email text here..." }
  ```

## Troubleshooting

### Issue: "ModuleNotFoundError" when running Python scripts

**Solution**: Make sure you've installed Python dependencies:
```bash
pip install -r backend/requirements.txt
```

### Issue: Backend can't execute Python scripts

**Solution**: 
1. Verify Python is in your PATH: `python --version` or `python3 --version`
2. Check if `python-shell` package is installed in backend: `cd backend && npm list python-shell`
3. Test Python execution: `GET http://localhost:5000/api/test-pythonshell`

### Issue: Frontend can't connect to backend (Network Error)

**Symptoms**: "Network Error" when clicking "Load Dataset" or "Train Model"

**Solution**: 
1. **Verify backend is running**: `curl http://localhost:5000/api/health`
2. **Check browser console** for connection status messages
3. **CORS is now properly configured** in backend/server.js
4. **The frontend now auto-detects backend connection** on page load
5. **See [DEBUGGING.md](./DEBUGGING.md) for detailed troubleshooting steps**

### Issue: Port already in use

**Solution**: 
- Backend: Set `PORT` environment variable: `PORT=3001 npm start`
- Frontend: Vite will automatically use the next available port

### Issue: Training takes too long or hangs

**Solution**: The system has timeout protection (30 seconds). For large datasets, the Python script limits to first 1000 samples for testing. Check the `email_fraud_detector.py` file to adjust this limit.

## Verification & Testing

After setup, verify everything works:

1. **Test Backend**:
   ```bash
   # Start backend
   cd backend
   npm start
   
   # In another terminal, test health endpoint
   curl http://localhost:5000/api/health
   
   # Test Python execution
   curl http://localhost:5000/api/test-pythonshell
   ```

2. **Test Python Script Directly**:
   ```bash
   cd backend/ml
   python email_fraud_detector.py train
   ```

3. **Test Frontend**: Open `http://localhost:5173` and verify the UI loads

## Known Bugs Fixed

✅ **Fixed**: Incomplete `detectIllegalEmail` function - Now fully implemented with comprehensive fraud detection patterns  
✅ **Fixed**: Missing Python requirements file - Created `requirements.txt`  
✅ **Fixed**: Missing setup documentation - Added comprehensive README  
✅ **Fixed**: Incorrect production build path (frontend → Frontend, build → dist)

## Technologies Used

- **Backend**: Node.js, Express.js, Python, scikit-learn, pandas, numpy
- **Frontend**: React, Vite, Tailwind CSS, Axios
- **ML**: TF-IDF Vectorization, Logistic Regression

## Development

### Running Tests

```bash
# Test Python ML script directly
cd backend/ml
python email_fraud_detector.py train

# Test backend endpoint
curl http://localhost:5000/api/health
```

### Building for Production

```bash
# Build frontend
cd Frontend
npm run build

# The built files will be in Frontend/dist/
# Update backend/server.js to serve these files in production mode
```

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!
