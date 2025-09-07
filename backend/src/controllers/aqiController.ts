import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { logger } from '../utils/logger';
import { openaqService } from '../services/openaqService';
import { mlService } from '../services/mlService';
import { AQIData, ForecastData, ApiResponse } from '../types';
import { AQIData as AQIDataModel } from '../models/AQIData';

export const getCurrentAQI = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: errors.array()[0].msg,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const { city } = req.query;
    
    if (!city || typeof city !== 'string') {
      res.status(400).json({
        success: false,
        error: 'City parameter is required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Try to get from cache first (last 5 minutes)
    const cachedData = await AQIDataModel.findOne({
      city: city,
      timestamp: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
      source: 'openaq',
    }).sort({ timestamp: -1 });

    if (cachedData) {
      const response: ApiResponse<AQIData> = {
        success: true,
        data: {
          city: cachedData.city,
          aqi: cachedData.aqi,
          pm25: cachedData.pm25,
          pm10: cachedData.pm10,
          no2: cachedData.no2,
          o3: cachedData.o3,
          co: cachedData.co,
          so2: cachedData.so2,
          timestamp: cachedData.timestamp.toISOString(),
          location: cachedData.location,
        },
        timestamp: new Date().toISOString(),
      };
      res.json(response);
      return;
    }

    // Fetch fresh data from OpenAQ
    const aqiData = await openaqService.getCurrentAQI(city);
    
    if (!aqiData) {
      res.status(404).json({
        success: false,
        error: 'AQI data not found for the specified city',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Cache the data
    await AQIDataModel.create({
      ...aqiData,
      source: 'openaq',
    });

    const response: ApiResponse<AQIData> = {
      success: true,
      data: aqiData,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getCurrentAQI:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  }
};

export const getAQITrend = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: errors.array()[0].msg,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const { city, hours = '72' } = req.query;
    
    if (!city || typeof city !== 'string') {
      res.status(400).json({
        success: false,
        error: 'City parameter is required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const hoursNum = parseInt(hours as string, 10);
    if (isNaN(hoursNum) || hoursNum < 1 || hoursNum > 168) {
      res.status(400).json({
        success: false,
        error: 'Hours must be between 1 and 168',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Get trend data from cache or fetch fresh
    const trendData = await openaqService.getAQITrend(city, hoursNum);

    const response: ApiResponse<AQIData[]> = {
      success: true,
      data: trendData,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getAQITrend:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  }
};

export const getAQIPrediction = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        message: errors.array()[0].msg,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const { city } = req.body;
    
    if (!city || typeof city !== 'string') {
      res.status(400).json({
        success: false,
        error: 'City parameter is required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Get current AQI data
    const currentAQI = await openaqService.getCurrentAQI(city);
    if (!currentAQI) {
      res.status(404).json({
        success: false,
        error: 'Current AQI data not found for the specified city',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Get predictions from ML service
    const predictions = await mlService.getPrediction(city, [6, 12, 24]);

    // Get trend data
    const trendData = await openaqService.getAQITrend(city, 24);

    const forecastData: ForecastData = {
      current: currentAQI,
      weather: {
        temperature: 25, // Mock weather data
        humidity: 60,
        pressure: 1013,
        windSpeed: 10,
        windDirection: 180,
        rainfall: 0,
        timestamp: new Date().toISOString(),
      },
      predictions,
      trend: trendData,
    };

    const response: ApiResponse<ForecastData> = {
      success: true,
      data: forecastData,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getAQIPrediction:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  }
};
