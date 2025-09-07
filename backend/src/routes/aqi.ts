import { Router } from 'express';
import { body, query } from 'express-validator';
import { getCurrentAQI, getAQITrend, getAQIPrediction } from '../controllers/aqiController';

const router = Router();

// Validation middleware
const validateCity = query('city')
  .notEmpty()
  .withMessage('City parameter is required')
  .isLength({ min: 2, max: 50 })
  .withMessage('City must be between 2 and 50 characters');

const validateHours = query('hours')
  .optional()
  .isInt({ min: 1, max: 168 })
  .withMessage('Hours must be between 1 and 168');

const validatePredictionRequest = [
  body('city')
    .notEmpty()
    .withMessage('City is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('City must be between 2 and 50 characters'),
];

// Routes
router.get('/current', [validateCity], getCurrentAQI);
router.get('/trend', [validateCity, validateHours], getAQITrend);
router.post('/predict', validatePredictionRequest, getAQIPrediction);

export default router;
