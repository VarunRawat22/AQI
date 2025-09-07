import axios from 'axios'
import { AQIData, ForecastData, ChartDataPoint } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const ML_SERVICE_URL = import.meta.env.VITE_ML_SERVICE_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const mlClient = axios.create({
  baseURL: ML_SERVICE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const apiService = {
  // AQI Data
  async getCurrentAQI(city: string): Promise<AQIData> {
    const response = await apiClient.get(`/api/aqi/current?city=${encodeURIComponent(city)}`)
    return response.data
  },

  async getAQITrend(city: string, hours: number = 72): Promise<ChartDataPoint[]> {
    const response = await apiClient.get(`/api/aqi/trend?city=${encodeURIComponent(city)}&hours=${hours}`)
    return response.data
  },

  async getAQIPrediction(city: string): Promise<ForecastData> {
    const response = await apiClient.post('/api/aqi/predict', { city })
    return response.data
  },

  // ML Service
  async getMLPrediction(city: string, horizons: number[] = [6, 12, 24]): Promise<any> {
    const response = await mlClient.post('/predict', { city, horizons })
    return response.data
  },

  async getMLHealth(): Promise<{ status: string }> {
    const response = await mlClient.get('/health')
    return response.data
  },

  // User Preferences
  async getUserPreferences(): Promise<any> {
    const response = await apiClient.get('/api/user/preferences')
    return response.data
  },

  async updateUserPreferences(preferences: any): Promise<any> {
    const response = await apiClient.post('/api/user/preferences', preferences)
    return response.data
  },

  // Health Check
  async getHealth(): Promise<{ status: string }> {
    const response = await apiClient.get('/api/health')
    return response.data
  },
}

// Request interceptor for adding auth tokens
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for handling errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
