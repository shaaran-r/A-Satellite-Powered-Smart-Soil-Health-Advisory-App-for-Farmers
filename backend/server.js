const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const qs = require('querystring');
const axios = require('axios');
const admin = require('firebase-admin');
const path = require('path');
const crypto = require('crypto');
const subprocess = require('child_process');

// Initialize Firebase Admin
const serviceAccount = require('./firebase.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://annam-4e4d3-default-rtdb.asia-southeast1.firebasedatabase.app/'
});

const db = admin.database();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// TNGIS API Configuration
const TNGIS_CONFIG = {
  url: "https://tngis.tn.gov.in/apps/generic_api/v2/land_details",
  headers: {
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    "X-APP-NAME": "demo",
    "X-Requested-With": "XMLHttpRequest",
    "Origin": "https://tngis.tn.gov.in",
    "Referer": "https://tngis.tn.gov.in/apps/gi_viewer/"
  }
};

// Routes

// Get all farms for a user
app.get('/api/farms/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const snapshot = await db.ref(`farms/${userId}`).once('value');
    const farms = snapshot.val() || {};
    res.json(Object.entries(farms).map(([id, data]) => ({ id, ...data })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new farm
app.post('/api/farms', async (req, res) => {
  try {
    const farmData = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const farmRef = db.ref(`farms/${req.body.userId}`).push();
    await farmRef.set(farmData);
    
    res.json({ id: farmRef.key, ...farmData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update farm
app.put('/api/farms/:farmId', async (req, res) => {
  try {
    const { farmId } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    
    await db.ref(`farms/${req.body.userId}/${farmId}`).update(updateData);
    res.json({ id: farmId, ...updateData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get NDVI data for a farm
app.get('/api/farms/:farmId/ndvi', async (req, res) => {
  try {
    const { farmId } = req.params;
    const { start, end } = req.query;
    
    // Mock NDVI data - replace with actual Google Earth Engine integration
    const mockNDVIData = {
      farmId,
      data: [
        { date: '2024-01-01', ndvi: 0.30, confidence: 0.85 },
        { date: '2024-02-01', ndvi: 0.35, confidence: 0.88 },
        { date: '2024-03-01', ndvi: 0.42, confidence: 0.92 },
        { date: '2024-04-01', ndvi: 0.48, confidence: 0.89 },
        { date: '2024-05-01', ndvi: 0.45, confidence: 0.91 },
        { date: '2024-06-01', ndvi: 0.52, confidence: 0.87 },
      ],
      summary: {
        average: 0.42,
        trend: 'increasing',
        lastUpdated: new Date().toISOString()
      }
    };
    
    res.json(mockNDVIData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get satellite imagery for a farm
app.get('/api/farms/:farmId/satellite', async (req, res) => {
  try {
    const { farmId } = req.params;
    
    // Mock satellite imagery data
    const mockImageryData = {
      farmId,
      images: [
        {
          date: '2024-06-01',
          type: 'true_color',
          url: 'https://example.com/satellite/farm_rgb.jpg',
          cloudCover: 5
        },
        {
          date: '2024-06-01',
          type: 'ndvi',
          url: 'https://example.com/satellite/farm_ndvi.jpg',
          cloudCover: 5
        }
      ],
      boundary: {
        type: "Polygon",
        coordinates: [[
          [78.74061845033077, 10.82519898630511],
          [78.74065809868631, 10.825252324607654],
          [78.74107248697085, 10.825259447784035],
          [78.74145304338296, 10.825258549359763],
          [78.74145682304193, 10.824412738730096],
          [78.74063398741568, 10.824393022132144]
        ]]
      }
    };
    
    res.json(mockImageryData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get soil data for a farm
app.get('/api/farms/:farmId/soil', async (req, res) => {
  try {
    const { farmId } = req.params;
    
    // Mock soil data
    const mockSoilData = {
      farmId,
      soilType: 'Red Loamy',
      pH: 6.5,
      texture: 'Loamy',
      nutrients: {
        nitrogen: 75,
        phosphorus: 65,
        potassium: 80,
        organicMatter: 3.2
      },
      healthScore: 82,
      recommendations: [
        'Add organic compost to improve soil structure',
        'Consider lime application to adjust pH',
        'Monitor phosphorus levels'
      ],
      lastTested: '2024-05-15T00:00:00Z'
    };
    
    res.json(mockSoilData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recommendations for a farm
app.get('/api/farms/:farmId/recommendations', async (req, res) => {
  try {
    const { farmId } = req.params;
    
    // Mock recommendations based on NDVI and soil data
    const mockRecommendations = {
      farmId,
      generatedAt: new Date().toISOString(),
      recommendations: {
        fertilizer: {
          type: 'NPK 19:19:19',
          quantity: '250 kg/hectare',
          timing: 'Apply in early morning',
          cost: '₹2,500',
          priority: 'high'
        },
        irrigation: {
          frequency: 'Every 3 days',
          duration: '2 hours',
          method: 'Drip irrigation preferred',
          waterQuantity: '500 liters',
          priority: 'medium'
        },
        pesticide: {
          type: 'Organic neem oil',
          concentration: '2ml/liter',
          frequency: 'Weekly application',
          cost: '₹800',
          priority: 'low'
        },
        harvesting: {
          expectedDate: '2024-08-15',
          estimatedYield: '4.2 tons/hectare',
          qualityGrade: 'Grade A',
          marketPrice: '₹25,000/ton'
        }
      },
      alerts: [
        {
          type: 'weather',
          message: 'Heavy rain expected in 3 days - delay irrigation',
          severity: 'medium'
        },
        {
          type: 'crop_health',
          message: 'NDVI showing slight decline in sector 3',
          severity: 'low'
        }
      ]
    };
    
    res.json(mockRecommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get credit score for a user
app.get('/api/users/:userId/credit-score', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Mock credit score calculation based on various factors
    const mockCreditScore = {
      userId,
      score: 78,
      grade: 'Good',
      factors: {
        ndviStability: {
          score: 85,
          weight: 30,
          description: 'Consistent crop health over seasons'
        },
        soilHealth: {
          score: 82,
          weight: 25,
          description: 'Good soil nutrient levels'
        },
        rainfallRisk: {
          score: 70,
          weight: 20,
          description: 'Moderate rainfall variability'
        },
        farmSize: {
          score: 75,
          weight: 15,
          description: 'Adequate farm size for productivity'
        },
        repaymentHistory: {
          score: 80,
          weight: 10,
          description: 'Good loan repayment record'
        }
      },
      loanEligibility: {
        eligible: true,
        maxAmount: 50000,
        interestRate: 12.5,
        tenure: 12
      },
      recommendations: [
        'Maintain consistent crop health monitoring',
        'Consider crop diversification to reduce risk',
        'Improve soil organic matter content'
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(mockCreditScore);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get weather data
app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    
    // Mock weather data - replace with actual weather API
    const mockWeatherData = {
      current: {
        temperature: 32,
        humidity: 65,
        windSpeed: 12,
        condition: 'Partly Cloudy',
        rainfall: 0
      },
      forecast: [
        {
          date: '2024-06-16',
          maxTemp: 34,
          minTemp: 26,
          humidity: 70,
          rainfall: 5,
          condition: 'Light Rain'
        },
        {
          date: '2024-06-17',
          maxTemp: 31,
          minTemp: 24,
          humidity: 80,
          rainfall: 15,
          condition: 'Heavy Rain'
        },
        {
          date: '2024-06-18',
          maxTemp: 33,
          minTemp: 25,
          humidity: 60,
          rainfall: 0,
          condition: 'Sunny'
        }
      ],
      alerts: [
        {
          type: 'rainfall',
          message: 'Heavy rain expected tomorrow',
          severity: 'medium'
        }
      ]
    };
    
    res.json(mockWeatherData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Disease analysis from uploaded image
app.post('/api/disease-analysis', async (req, res) => {
  try {
    const { image } = req.body;
    
    // Mock disease analysis - replace with actual ML model
    const mockAnalysis = {
      disease: 'Leaf Blight',
      confidence: 0.87,
      severity: 'Moderate',
      affectedArea: '25%',
      treatment: {
        immediate: [
          'Remove affected leaves immediately',
          'Spray copper-based fungicide',
          'Improve air circulation'
        ],
        preventive: [
          'Regular monitoring',
          'Avoid overhead irrigation',
          'Maintain proper plant spacing'
        ]
      },
      cost: '₹1,200',
      timeline: '7-10 days for recovery',
      followUp: 'Check in 1 week'
    };
    
    res.json(mockAnalysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TNGIS API integration for land details
app.post('/api/tngis/land-details', async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    // Prepare data for TNGIS API (must be decimal, not safe)
    const data = qs.stringify({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      up: ""
    });

    const response = await axios.post(TNGIS_CONFIG.url, data, {
      headers: TNGIS_CONFIG.headers
    });

    // Prepare a Firebase-safe key for storage
    const safeLat = latitude.toString().replace(/\./g, '_');
    const safeLon = longitude.toString().replace(/\./g, '_');
    const key = `${safeLat}_${safeLon}`;
    await db.ref(`landDetails/${key}`).set(response.data);

    res.json({ stored: true, data: response.data });
  } catch (error) {
    console.error('TNGIS API Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch land details from TNGIS', stored: false });
  }
});

// Google Earth Engine integration endpoint
app.post('/api/gee/calculate-indices', async (req, res) => {
  try {
    const { boundary, startDate, endDate } = req.body;
    
    // This would integrate with Google Earth Engine Python API
    // For now, returning mock data
    const mockGEEData = {
      ndvi: {
        mean: 0.42,
        min: 0.25,
        max: 0.65,
        std: 0.12
      },
      ndwi: {
        mean: 0.15,
        min: -0.1,
        max: 0.4,
        std: 0.08
      },
      evi: {
        mean: 0.38,
        min: 0.20,
        max: 0.58,
        std: 0.10
      },
      savi: {
        mean: 0.35,
        min: 0.18,
        max: 0.55,
        std: 0.09
      },
      gci: {
        mean: 1.8,
        min: 1.2,
        max: 2.5,
        std: 0.3
      },
      hotspots: [
        {
          lat: 10.8249,
          lon: 78.7410,
          type: 'high_ndvi',
          value: 0.65
        },
        {
          lat: 10.8247,
          lon: 78.7412,
          type: 'low_ndvi',
          value: 0.25
        }
      ],
      lastUpdated: new Date().toISOString()
    };
    
    res.json(mockGEEData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Add this endpoint after your other API routes
app.get('/api/mapData', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId required' });

    // Get user's lat/lon
    const locSnap = await db.ref(`userLocations/${userId}`).once('value');
    const loc = locSnap.val();
    if (!loc) return res.status(404).json({ error: 'No location for user' });

    // Prepare Firebase-safe key
    const safeLat = loc.latitude.toString().replace(/\./g, '_');
    const safeLon = loc.longitude.toString().replace(/\./g, '_');
    const key = `${safeLat}_${safeLon}`;

    // Get land details
    const landSnap = await db.ref(`landDetails/${key}`).once('value');
    const land = landSnap.val();
    if (!land) return res.status(404).json({ error: 'No land details for user location' });

    // Parse geojson_geom for boundary
    let boundary = [];
    if (land.data && land.data.geojson_geom) {
      try {
        const geo = JSON.parse(land.data.geojson_geom);
        if (geo.type === 'MultiPolygon') {
          boundary = geo.coordinates.flat(2).map(([lon, lat]) => ({
            latitude: lat,
            longitude: lon,
          }));
        }
      } catch (e) {}
    }
    console.log(land.data,userId);
    res.json({ boundary, landDetails: land.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Signup endpoint
app.post('/api/signup', async (req, res) => {
  try {
    const { username, phone, password, newUser } = req.body;
    if (!username || !phone || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user with this phone already exists
    const usersSnapshot = await db.ref('users').orderByChild('phone').equalTo(phone).once('value');
    const users = usersSnapshot.val();

    if (users) {
      // User exists, check if username and password match
      const existingUserId = Object.keys(users)[0];
      const existingUser = users[existingUserId];
      if (existingUser.username === username && existingUser.password === password) {
        // Credentials match, allow login
        return res.json({ success: true, userId: existingUserId, alreadyExists: true });
      } else {
        // Credentials do not match
        return res.json({ success: true, userId: existingUserId, alreadyExists: false });
      }
    }
    if(newUser){
      // Generate a userId (token)
      const userId = crypto.randomBytes(16).toString('hex');

      // Hash the password (for demo, use plain text; for production, use bcrypt)
      const hashedPassword = password; // Replace with hash in production

      // Store in Firebase
      await db.ref(`users/${userId}`).set({
        username,
        phone,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
      });

      return res.json({ success: true, userId, alreadyExists: false });
    }
    return res.json({ success: false, userId:'Not Found' , alreadyExists: false })
  } catch (error) {
      res.status(500).json({ error: error.message });
  }
});

// Get user data
app.get('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const snapshot = await db.ref(`users/${userId}`).once('value');
    const user = snapshot.val();
    //console.log(userId, user);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save user location
app.post('/api/users/:userId/location', async (req, res) => {
  try {
    const { userId } = req.params;
    const { latitude, longitude } = req.body;
    if (!latitude || !longitude) return res.status(400).json({ error: 'lat/lon required' });
    await db.ref(`userLocations/${userId}`).set({ latitude, longitude });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ndvi', async (req, res)=>{
  const { userId, boundary } = req.body;
  // Convert boundary array to GeoJSON Polygon
  let geojsonPolygon = {
    type: "Polygon",
    coordinates: [[
      ...boundary.map(pt => [pt.longitude, pt.latitude])
    ]]
  };
  subprocess.exec(`python3 ./gee-service.py '${JSON.stringify(geojsonPolygon)}'`, async (error, stdout, stderr) => {
    if (error) {
      console.error(`exec error: ${error}`);
      return res.status(500).json({ error: 'Failed to calculate NDVI' });
    }
    try {
      const result = JSON.parse(stdout);
      if (userId) {
        // Store result in users database under ndviResults
        await db.ref(`users/${userId}/ndviResults`).push({
          result,
          boundary,
          createdAt: new Date().toISOString()
        });
      }
      console.log(result);
      res.json(result);
    } catch (parseError) {
      console.error(`JSON parse error: ${parseError}`);
      res.status(500).json({ error: 'Failed to parse NDVI result' });
    }
  });
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;