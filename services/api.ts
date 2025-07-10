// API service for backend communication
const API_BASE_URL = 'https://trusty-hamster-united.ngrok-free.app/api';

class ApiService {
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Farm Management
  async getFarms(userId: string) {
    return this.makeRequest(`/farms/${userId}`);
  }

  async createFarm(farmData: any) {
    return this.makeRequest('/farms', {
      method: 'POST',
      body: JSON.stringify(farmData),
    });
  }

  async updateFarm(farmId: string, farmData: any) {
    return this.makeRequest(`/farms/${farmId}`, {
      method: 'PUT',
      body: JSON.stringify(farmData),
    });
  }

  // NDVI and Satellite Data
  async getNDVIData(farmId: string, dateRange?: { start: string; end: string }) {
    const params = dateRange ? `?start=${dateRange.start}&end=${dateRange.end}` : '';
    return this.makeRequest(`/farms/${farmId}/ndvi${params}`);
  }
 
  // Soil Information
  async getSoilData(farmId: string) {
    return this.makeRequest(`/farms/${farmId}/soil`);
  }

  // Recommendations
  async getRecommendations(farmId: string) {
    return this.makeRequest(`/farms/${farmId}/recommendations`);
  }

  // Credit Score
  async getCreditScore(userId: string) {
    return this.makeRequest(`/users/${userId}/credit-score`);
  }

  // Weather Data
  async getWeatherData(latitude: number, longitude: number,NDVI: number,NDWI: number,BSI: number) {
    return this.makeRequest(`/weather`, {
      method: 'POST',
      body: JSON.stringify({ lat:latitude, lon:longitude, ndvi: NDVI, ndwi: NDWI, bsi: BSI }),
    });
  }

  // Disease Detection
  async analyzeDisease(imageBase64: string) {
    return this.makeRequest('/disease-analysis', {
      method: 'POST',
      body: JSON.stringify({ image: imageBase64 }),
    });
  }

  // TNGIS API Integration
  async getLandDetails(latitude: number, longitude: number) {
    return this.makeRequest('/tngis/land-details', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Map Data
  async getMapData() {
    return this.makeRequest('/mapData');
  }

  // Signup
  async signup(username: string, phone: string, password: string, newUser :boolean = false) {
    return this.makeRequest('/signup', {
      method: 'POST',
      body: JSON.stringify({ username, phone, password, newUser }),
    });
  }

  async getUser(userId: string) {
    return this.makeRequest(`/users/${userId}`);
  }

  async saveUserLocation(userId: string, latitude: number, longitude: number) {
    return this.makeRequest(`/users/${userId}/location`, {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  async getMapDataForUser(userId: string) {
    return this.makeRequest(`/mapData?userId=${userId}`);
  }

  async getNdvi(userId: string, boundary: Array<{ latitude: number; longitude: number }>) {
    return this.makeRequest('/ndvi', {
      method: 'POST',
      body: JSON.stringify({ userId, boundary }),
    });
  }

  // External Recommendation API (streaming)
  async recommendStream(data: {
    name: string;
    location: string;
    soil_type: string;
    ndvi: number;
    weather_forecast: string;
    question: string;
  }) {
    const url = 'https://ai-server-ws-16-8000.ml.iit-ropar.truefoundry.cloud/recommend';
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.body;
  }

  async recommendText(data: {
    name: string;
    location: string;
    soil_type: string;
    ndvi: number;
    weather_forecast: string;
    question: string;
  }) {
    const url = 'https://ai-server-ws-16-8000.ml.iit-ropar.truefoundry.cloud/recommend';
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.text();
  }

  async recommendStreamText(
    data: {
      name: string;
      location: string;
      soil_type: string;
      ndvi: number;
      weather_forecast: string;
      question: string;
    },
    onData: (chunk: string) => void
  ) {
    const url = 'https://ai-server-ws-16-8000.ml.iit-ropar.truefoundry.cloud/recommend';
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    const reader = response.body?.getReader();
    if (!reader) throw new Error('No stream available');
    const decoder = new TextDecoder();
    let done = false;
    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        const chunk = decoder.decode(value);
        onData(chunk);
      }
    }
  }
}

export const apiService = new ApiService();