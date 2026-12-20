import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Eventful API', () => {
  it('should return 200 on the health endpoint', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.text).toBe('Server is running');
  });

  it('should reject requests without an authentication token', async () => {
  const response = await request(app).get('/api/events/my/created');

  expect(response.status).toBe(401);
  expect(response.body.message).toBe('Access denied. No token provided.');
});

  it('should reject an incorrectly formatted authorization header', async () => {
    const response = await request(app)
      .get('/api/events/my/created')
      .set('Authorization', 'InvalidToken');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid authorization header format.');
  });
  
});