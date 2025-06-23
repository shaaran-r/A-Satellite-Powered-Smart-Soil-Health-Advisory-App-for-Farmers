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

  async getSatelliteImagery(farmId: string) {
    return this.makeRequest(`/farms/${farmId}/satellite`);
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
  async getWeatherData(latitude: number, longitude: number) {
    return this.makeRequest(`/weather?lat=${latitude}&lon=${longitude}`);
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
}

export const apiService = new ApiService();