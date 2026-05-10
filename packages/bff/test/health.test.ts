import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('GET /api/health', () => {
  it('returns HTTP 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('returns status: ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.status).toBe('ok');
  });

  it('returns service name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.service).toBe('customer-screen-bff');
  });

  it('returns a valid ISO timestamp', async () => {
    const res = await request(app).get('/api/health');
    expect(() => new Date(res.body.timestamp as string)).not.toThrow();
    expect(new Date(res.body.timestamp as string).getTime()).not.toBeNaN();
  });

  it('returns stage field', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body).toHaveProperty('stage');
  });
});

describe('GET /api/unknown-route', () => {
  it('returns 404 with error envelope', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
