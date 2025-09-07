export interface AQIData {
  city: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  co: number;
  so2: number;
  timestamp: string;
  location: {
    lat: number;
    lng: number;
  };
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  rainfall: number;
  timestamp: string;
}

export interface PredictionData {
  horizon: number; // hours ahead
  aqi: number;
  confidence: number;
  timestamp: string;
}

export interface ForecastData {
  current: AQIData;
  weather: WeatherData;
  predictions: PredictionData[];
  trend: AQIData[];
}

export interface UserPreferences {
  city: string;
  alerts: {
    enabled: boolean;
    threshold: number;
    email: boolean;
    push: boolean;
  };
  theme: 'light' | 'dark' | 'auto';
  units: 'metric' | 'imperial';
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  timestamp: string;
  city: string;
  aqi: number;
  threshold: number;
}

export interface ChartDataPoint {
  timestamp: string;
  aqi: number;
  pm25: number;
  pm10: number;
  temperature: number;
  humidity: number;
}

export interface OpenAQResponse {
  meta: {
    name: string;
    license: string;
    website: string;
    page: number;
    limit: number;
    found: number;
  };
  results: Array<{
    location: string;
    parameter: string;
    date: {
      utc: string;
      local: string;
    };
    value: number;
    unit: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    country: string;
    city: string;
  }>;
}

export interface OpenWeatherResponse {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  wind: {
    speed: number;
    deg: number;
  };
  rain?: {
    '1h': number;
  };
  dt: number;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  name: string;
}

export interface MLPredictionRequest {
  city: string;
  horizons: number[];
}

export interface MLPredictionResponse {
  predictions: PredictionData[];
  model_info: {
    version: string;
    accuracy: number;
    last_trained: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
