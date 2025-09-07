import axios from 'axios';
import { logger } from '../utils/logger';
import { MLPredictionRequest, MLPredictionResponse, PredictionData } from '../types';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

class MLService {
  private baseURL: string;

  constructor() {
    this.baseURL = ML_SERVICE_URL;
  }

  async getPrediction(city: string, horizons: number[] = [6, 12, 24]): Promise<PredictionData[]> {
    try {
      const request: MLPredictionRequest = {
        city,
        horizons,
      };

      const response = await axios.post<MLPredictionResponse>(`${this.baseURL}/predict`, request, {
        timeout: 30000, // 30 seconds timeout for ML predictions
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data.predictions;
    } catch (error) {
      logger.error('Error fetching ML prediction:', error);
      
      // Return mock data if ML service is unavailable
      return this.getMockPredictions(city, horizons);
    }
  }

  async getHealth(): Promise<{ status: string }> {
    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 5000,
      });
      return response.data;
    } catch (error) {
      logger.error('ML service health check failed:', error);
      return { status: 'unhealthy' };
    }
  }

  private getMockPredictions(city: string, horizons: number[]): PredictionData[] {
    const now = new Date();
    
    return horizons.map(horizon => {
      const futureTime = new Date(now.getTime() + horizon * 60 * 60 * 1000);
      
      // Generate mock prediction with some randomness
      const baseAQI = 50 + Math.random() * 100;
      const confidence = 0.7 + Math.random() * 0.2; // 70-90% confidence
      
      return {
        horizon,
        aqi: Math.round(baseAQI),
        confidence,
        timestamp: futureTime.toISOString(),
      };
    });
  }
}

export const mlService = new MLService();
