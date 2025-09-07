import { Router } from 'express';
import { Request, Response } from 'express';
import { mlService } from '../services/mlService';
import { ApiResponse } from '../types';

const router = Router();

export const getHealth = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check ML service health
    const mlHealth = await mlService.getHealth();
    
    const healthStatus = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: 'OK', // MongoDB connection status would be checked here
        ml_service: mlHealth.status,
      },
    };

    const response: ApiResponse = {
      success: true,
      data: healthStatus,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Health check failed',
      timestamp: new Date().toISOString(),
    });
  }
};

router.get('/', getHealth);

export default router;
