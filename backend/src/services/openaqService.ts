import axios from 'axios';
import { logger } from '../utils/logger';
import { OpenAQResponse, AQIData } from '../types';

const OPENAQ_BASE_URL = process.env.OPENAQ_BASE || 'https://api.openaq.org/v2';

class OpenAQService {
  private baseURL: string;

  constructor() {
    this.baseURL = OPENAQ_BASE_URL;
  }

  async getCurrentAQI(city: string): Promise<AQIData | null> {
    try {
      const response = await axios.get<OpenAQResponse>(`${this.baseURL}/latest`, {
        params: {
          city: city,
          limit: 1,
        },
        timeout: 10000,
      });

      if (!response.data.results || response.data.results.length === 0) {
        logger.warn(`No AQI data found for city: ${city}`);
        return null;
      }

      const result = response.data.results[0];
      
      // Calculate AQI from PM2.5 (simplified calculation)
      const pm25 = result.value;
      const aqi = this.calculateAQI(pm25);

      return {
        city: result.city,
        aqi: aqi,
        pm25: pm25,
        pm10: pm25 * 1.2, // Approximate conversion
        no2: 0, // Would need separate API call
        o3: 0,  // Would need separate API call
        co: 0,  // Would need separate API call
        so2: 0, // Would need separate API call
        timestamp: result.date.utc,
        location: {
          lat: result.coordinates.latitude,
          lng: result.coordinates.longitude,
        },
      };
    } catch (error) {
      logger.error('Error fetching AQI data from OpenAQ:', error);
      throw new Error('Failed to fetch AQI data');
    }
  }

  async getAQITrend(city: string, hours: number = 72): Promise<AQIData[]> {
    try {
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - hours * 60 * 60 * 1000);

      const response = await axios.get<OpenAQResponse>(`${this.baseURL}/measurements`, {
        params: {
          city: city,
          date_from: startDate.toISOString(),
          date_to: endDate.toISOString(),
          limit: 1000,
          parameter: 'pm25',
        },
        timeout: 15000,
      });

      if (!response.data.results || response.data.results.length === 0) {
        logger.warn(`No trend data found for city: ${city}`);
        return [];
      }

      // Group by hour and calculate average AQI
      const hourlyData = this.groupByHour(response.data.results);
      
      return hourlyData.map(data => ({
        city: data.city,
        aqi: this.calculateAQI(data.pm25),
        pm25: data.pm25,
        pm10: data.pm25 * 1.2,
        no2: 0,
        o3: 0,
        co: 0,
        so2: 0,
        timestamp: data.timestamp,
        location: data.location,
      }));
    } catch (error) {
      logger.error('Error fetching AQI trend data:', error);
      throw new Error('Failed to fetch AQI trend data');
    }
  }

  private calculateAQI(pm25: number): number {
    // Simplified AQI calculation based on PM2.5
    // This is a basic implementation - in production, use proper AQI calculation
    if (pm25 <= 12) return Math.round((50 / 12) * pm25);
    if (pm25 <= 35.4) return Math.round(50 + ((100 - 50) / (35.4 - 12)) * (pm25 - 12));
    if (pm25 <= 55.4) return Math.round(100 + ((150 - 100) / (55.4 - 35.4)) * (pm25 - 35.4));
    if (pm25 <= 150.4) return Math.round(150 + ((200 - 150) / (150.4 - 55.4)) * (pm25 - 55.4));
    if (pm25 <= 250.4) return Math.round(200 + ((300 - 200) / (250.4 - 150.4)) * (pm25 - 150.4));
    return Math.round(300 + ((500 - 300) / (500.4 - 250.4)) * (pm25 - 250.4));
  }

  private groupByHour(results: any[]): any[] {
    const grouped = new Map<string, any[]>();
    
    results.forEach(result => {
      const hour = new Date(result.date.utc).toISOString().substring(0, 13) + ':00:00Z';
      if (!grouped.has(hour)) {
        grouped.set(hour, []);
      }
      grouped.get(hour)!.push(result);
    });

    return Array.from(grouped.entries()).map(([hour, data]) => {
      const avgPm25 = data.reduce((sum, d) => sum + d.value, 0) / data.length;
      const first = data[0];
      
      return {
        city: first.city,
        pm25: avgPm25,
        timestamp: hour,
        location: {
          lat: first.coordinates.latitude,
          lng: first.coordinates.longitude,
        },
      };
    }).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }
}

export const openaqService = new OpenAQService();
