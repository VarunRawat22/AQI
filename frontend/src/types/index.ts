export interface AQIData {
  city: string
  aqi: number
  pm25: number
  pm10: number
  no2: number
  o3: number
  co: number
  so2: number
  timestamp: string
  location: {
    lat: number
    lng: number
  }
}

export interface WeatherData {
  temperature: number
  humidity: number
  pressure: number
  windSpeed: number
  windDirection: number
  rainfall: number
  timestamp: string
}

export interface PredictionData {
  horizon: number // hours ahead
  aqi: number
  confidence: number
  timestamp: string
}

export interface ForecastData {
  current: AQIData
  weather: WeatherData
  predictions: PredictionData[]
  trend: AQIData[]
}

export interface AQICategory {
  min: number
  max: number
  label: string
  color: string
  description: string
  healthAdvice: string
}

export interface City {
  name: string
  country: string
  lat: number
  lng: number
  timezone: string
}

export interface UserPreferences {
  city: string
  alerts: {
    enabled: boolean
    threshold: number
    email: boolean
    push: boolean
  }
  theme: 'light' | 'dark' | 'auto'
  units: 'metric' | 'imperial'
}

export interface HealthTip {
  id: string
  category: 'general' | 'sensitive' | 'outdoor' | 'indoor'
  title: string
  description: string
  aqiRange: {
    min: number
    max: number
  }
  icon: string
}

export interface Alert {
  id: string
  type: 'warning' | 'danger' | 'info'
  title: string
  message: string
  timestamp: string
  city: string
  aqi: number
  threshold: number
}

export interface ChartDataPoint {
  timestamp: string
  aqi: number
  pm25: number
  pm10: number
  temperature: number
  humidity: number
}

export interface ModelMetrics {
  mae: number
  rmse: number
  smape: number
  f1: number
  horizon: number
}

export interface ModelInfo {
  id: string
  city: string
  version: string
  createdAt: string
  metrics: ModelMetrics[]
  isActive: boolean
}
