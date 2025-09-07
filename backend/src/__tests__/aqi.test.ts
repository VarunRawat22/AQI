/**
 * Tests for AQI Controller
 */

import request from 'supertest';
import { app } from '../index';

describe('AQI Controller', () => {
  describe('GET /api/aqi/current', () => {
    it('should return current AQI data for a valid city', async () => {
      const response = await request(app)
        .get('/api/aqi/current')
        .query({ city: 'Delhi' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('city');
      expect(response.body.data).toHaveProperty('aqi');
      expect(response.body.data).toHaveProperty('timestamp');
    });

    it('should return 400 for missing city parameter', async () => {
      const response = await request(app)
        .get('/api/aqi/current');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 for invalid city parameter', async () => {
      const response = await request(app)
        .get('/api/aqi/current')
        .query({ city: 'a' }); // Too short

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/aqi/trend', () => {
    it('should return AQI trend data for a valid city', async () => {
      const response = await request(app)
        .get('/api/aqi/trend')
        .query({ city: 'Delhi', hours: '24' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return 400 for invalid hours parameter', async () => {
      const response = await request(app)
        .get('/api/aqi/trend')
        .query({ city: 'Delhi', hours: '200' }); // Too high

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/aqi/predict', () => {
    it('should return prediction data for a valid city', async () => {
      const response = await request(app)
        .post('/api/aqi/predict')
        .send({ city: 'Delhi' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('current');
      expect(response.body.data).toHaveProperty('predictions');
      expect(response.body.data).toHaveProperty('weather');
    });

    it('should return 400 for missing city in request body', async () => {
      const response = await request(app)
        .post('/api/aqi/predict')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
