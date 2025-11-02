const express = require('express');
const cors = require('cors');
const { PythonShell } = require('python-shell');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process'); // ADDED

const app = express();
// Use port 3001 if 5000 is taken (macOS ControlCenter uses 5000)
const port = process.env.PORT || 3001;

// Enhanced CORS configuration
// CORS middleware automatically handles OPTIONS preflight requests
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Create datasets directory if it doesn't exist
const datasetsDir = path.join(__dirname, 'datasets');
if (!fs.existsSync(datasetsDir)) {
  fs.mkdirSync(datasetsDir, { recursive: true });
}

// Test if PythonShell can run basic Python - ADDED
app.get('/api/test-pythonshell', (req, res) => {
  console.log('Testing PythonShell basic functionality...');
  
  const options = {
    mode: 'text',
    pythonOptions: ['-u'],
    scriptPath: path.join(__dirname, 'ml'),
    args: [],
    encoding: 'utf8'
  };

  // Create a simple Python script string
  const pythonCode = `
print("Hello from Python!")
import sys
print("Python version:", sys.version)
import pandas as pd
print("Pandas version:", pd.__version__)
import numpy as np
print("Numpy version:", np.__version__)
import sklearn
print("Scikit-learn version:", sklearn.__version__)
print("Test completed successfully!")
`;

  PythonShell.runString(pythonCode, options, (err, results) => {
    if (err) {
      console.error('PythonShell string error:', err);
      return res.json({ 
        success: false, 
        error: err.message,
        working: false
      });
    }
    
    console.log('PythonShell test results:', results);
    res.json({ 
      success: true, 
      output: results,
      working: true
    });
  });
});

// API endpoint to load dataset
app.post('/api/load-dataset', (req, res) => {
  const { filepath } = req.body;
  
  const options = {
    mode: 'text',
    pythonOptions: ['-u'],
    scriptPath: path.join(__dirname, 'ml'),
    args: ['load', filepath || 'sample'],
    encoding: 'utf8' // ADDED
  };

  // ADDED timeout
  const timeout = setTimeout(() => {
    res.json({ 
      success: false, 
      error: 'Load dataset timeout',
      output: 'Process took too long to complete'
    });
  }, 30000);

  PythonShell.run('email_fraud_detector.py', options, (err, results) => {
    clearTimeout(timeout); // ADDED
    
    if (err) {
      console.error('Python error in load-dataset:', err);
      return res.json({ 
        success: false, 
        error: err.message,
        logs: err.logs || [],
        output: results || 'No output'
      });
    }
    
    const output = results ? results.join('\n') : '';
    const success = output.includes('success') || output.includes('Sample dataset created');
    
    res.json({ 
      success, 
      message: output,
      output: output
    });
  });
});

// API endpoint to train model - UPDATED
app.post('/api/train-model', (req, res) => {
  console.log('Starting model training...');
  console.log('Python script path:', path.join(__dirname, 'ml', 'email_fraud_detector.py'));
  console.log('Current working directory:', process.cwd());

  const options = {
    mode: 'text',
    pythonOptions: ['-u'],
    scriptPath: path.join(__dirname, 'ml'),
    args: ['train'],
    encoding: 'utf8'
  };

  console.log('PythonShell options:', JSON.stringify(options, null, 2));

  // Create a timeout to handle hanging processes - ADDED
  const timeout = setTimeout(() => {
    console.log('Training process timeout - taking too long');
    res.json({ 
      success: false, 
      error: 'Training process timeout',
      output: 'Process took too long to complete'
    });
  }, 30000);

  PythonShell.run('email_fraud_detector.py', options, (err, results) => {
    clearTimeout(timeout); // ADDED
    
    if (err) {
      console.error('Python error details:', err);
      console.error('Error stack:', err.stack);
      
      // Try to get more detailed error information
      let errorDetails = err.message;
      if (err.trace) {
        errorDetails += '\nTrace: ' + err.trace;
      }
      
      return res.json({ 
        success: false, 
        error: 'Python execution failed',
        details: errorDetails,
        output: results || 'No output from Python'
      });
    }
    
    console.log('Python script completed with results:', results);
    const output = results ? results.join('\n') : 'No output';
    
    // More robust parsing of results
    const trainAccMatch = output.match(/Training Accuracy: (\d+\.\d+)/);
    const testAccMatch = output.match(/Testing Accuracy: (\d+\.\d+)/);
    
    const train_acc = trainAccMatch ? parseFloat(trainAccMatch[1]) : 0;
    const test_acc = testAccMatch ? parseFloat(testAccMatch[1]) : 0;
    
    const success = trainAccMatch !== null && testAccMatch !== null;
    
    res.json({ 
      success: success, 
      train_acc, 
      test_acc, 
      output: output,
      trained: success
    });
  });
});

// Alternative training endpoint using child_process - ADDED
app.post('/api/train-model-alt', (req, res) => {
  console.log('Trying alternative training method with child_process...');
  
  const pythonProcess = spawn('python', [
    path.join(__dirname, 'ml', 'email_fraud_detector.py'),
    'train'
  ], {
    cwd: path.join(__dirname, 'ml')
  });

  let output = '';
  let errorOutput = '';

  pythonProcess.stdout.on('data', (data) => {
    output += data.toString();
    console.log('Python stdout:', data.toString());
  });

  pythonProcess.stderr.on('data', (data) => {
    errorOutput += data.toString();
    console.error('Python stderr:', data.toString());
  });

  pythonProcess.on('close', (code) => {
    console.log(`Python process exited with code ${code}`);
    
    if (code === 0) {
      // Parse the output
      const trainAccMatch = output.match(/Training Accuracy: (\d+\.\d+)/);
      const testAccMatch = output.match(/Testing Accuracy: (\d+\.\d+)/);
      
      const train_acc = trainAccMatch ? parseFloat(trainAccMatch[1]) : 0;
      const test_acc = testAccMatch ? parseFloat(testAccMatch[1]) : 0;
      
      res.json({ 
        success: true, 
        train_acc, 
        test_acc, 
        output: output 
      });
    } else {
      res.json({ 
        success: false, 
        error: `Python process failed with code ${code}`,
        output: output,
        errorOutput: errorOutput
      });
    }
  });
});

// API endpoint to predict email - UPDATED
app.post('/api/predict', (req, res) => {
  const { emailText } = req.body;
  
  if (!emailText || emailText.trim() === '') {
    return res.json({ 
      success: false, 
      error: 'No email text provided' 
    });
  }
  
  const cleanEmailText = emailText.replace(/"/g, '\\"').replace(/'/g, "\\'");
  
  const options = {
    mode: 'text',
    pythonOptions: ['-u'],
    scriptPath: path.join(__dirname, 'ml'),
    args: ['predict', cleanEmailText],
    encoding: 'utf8' // ADDED
  };

  // ADDED timeout
  const timeout = setTimeout(() => {
    // Fallback prediction
    const lowerText = emailText.toLowerCase();
    const isLikelyFraudulent = 
      lowerText.includes('win') || 
      lowerText.includes('free') || 
      lowerText.includes('gift') ||
      lowerText.includes('card') ||
      lowerText.includes('claim') ||
      lowerText.includes('prize') ||
      (lowerText.includes('paypal') && lowerText.includes('verify'));
    
    const mockResult = isLikelyFraudulent 
      ? "Prediction: Fraudulent (Confidence: 0.87)" 
      : "Prediction: Legitimate (Confidence: 0.92)";
    
    res.json({ 
      success: true, 
      result: `Fallback: ${mockResult}`,
      isFallback: true
    });
  }, 15000);

  PythonShell.run('email_fraud_detector.py', options, (err, results) => {
    clearTimeout(timeout); // ADDED
    
    console.log('Python results:', results);
    if (err) {
      console.error('Python error in predict:', err);
      
      // Fallback prediction
      const lowerText = emailText.toLowerCase();
      const isLikelyFraudulent = 
        lowerText.includes('win') || 
        lowerText.includes('free') || 
        lowerText.includes('gift') ||
        lowerText.includes('card') ||
        lowerText.includes('claim') ||
        lowerText.includes('prize') ||
        (lowerText.includes('paypal') && lowerText.includes('verify'));
      
      const mockResult = isLikelyFraudulent 
        ? "Prediction: Fraudulent (Confidence: 0.87)" 
        : "Prediction: Legitimate (Confidence: 0.92)";
      
      return res.json({ 
        success: true, 
        result: `Fallback: ${mockResult}`,
        isFallback: true
      });
    }
    
    const output = results ? results.join('\n') : 'No prediction result';
    res.json({ 
      success: true, 
      result: output,
      isFallback: false
    });
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  // Serve static files from the React app
  app.use(express.static(path.join(__dirname, '../Frontend/dist')));
  
  // Handle React routing, return all requests to React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../Frontend/dist', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error',
    message: err.message 
  });
});

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Endpoint not found',
    message: `The requested endpoint ${req.url} was not found.` 
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});