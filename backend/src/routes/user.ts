import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, getProfile, updatePreferences } from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Validation middleware
const validateRegistration = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const validatePreferences = [
  body('city')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('City must be between 2 and 50 characters'),
  body('alerts.threshold')
    .optional()
    .isInt({ min: 0, max: 500 })
    .withMessage('Alert threshold must be between 0 and 500'),
  body('theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Theme must be light, dark, or auto'),
  body('units')
    .optional()
    .isIn(['metric', 'imperial'])
    .withMessage('Units must be metric or imperial'),
];

// Routes
router.post('/register', validateRegistration, register);
router.post('/login', validateLogin, login);
router.get('/profile', authenticate, getProfile);
router.put('/preferences', authenticate, validatePreferences, updatePreferences);

export default router;
