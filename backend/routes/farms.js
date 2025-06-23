const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');

// Farm management routes
router.get('/:userId', async (req, res) => {
  // Implementation in main server.js
});

router.post('/', async (req, res) => {
  // Implementation in main server.js
});

router.put('/:farmId', async (req, res) => {
  // Implementation in main server.js
});

// Advanced GEE integration
router.post('/:farmId/gee-analysis', async (req, res) => {
  try {
    const { farmId } = req.params;
    const { boundary, startDate, endDate } = req.body;
    
    // Call Python GEE service
    const pythonProcess = spawn('python', [
      path.join(__dirname, '../gee-service.py'),
      'calculate_indices',
      JSON.stringify(boundary),
      startDate,
      endDate
    ]);
    
    let dataString = '';
    let errorString = '';
    
    pythonProcess.stdout.on('data', (data) => {
      dataString += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      errorString += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const results = JSON.parse(dataString);
          res.json({
            farmId,
            analysis: results,
            generatedAt: new Date().toISOString()
          });
        } catch (parseError) {
          res.status(500).json({ error: 'Failed to parse GEE results' });
        }
      } else {
        console.error('Python script error:', errorString);
        res.status(500).json({ error: 'GEE analysis failed' });
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Time series data
router.get('/:farmId/time-series/:index', async (req, res) => {
  try {
    const { farmId, index } = req.params;
    const { startDate, endDate, boundary } = req.query;
    
    const pythonProcess = spawn('python', [
      path.join(__dirname, '../gee-service.py'),
      'time_series',
      boundary,
      startDate,
      endDate,
      index
    ]);
    
    let dataString = '';
    
    pythonProcess.stdout.on('data', (data) => {
      dataString += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const results = JSON.parse(dataString);
          res.json({
            farmId,
            index,
            timeSeries: results,
            generatedAt: new Date().toISOString()
          });
        } catch (parseError) {
          res.status(500).json({ error: 'Failed to parse time series data' });
        }
      } else {
        res.status(500).json({ error: 'Time series analysis failed' });
      }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;