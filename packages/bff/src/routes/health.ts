import { Router } from 'express';

export const healthRouter = Router();

/**
 * GET /api/health
 *
 * Used as a smoke-test after every deploy (see CI/CD workflows).
 * Returns 200 when the Lambda is warm and the Express app is healthy.
 */
healthRouter.get('/health', (_req, res) => {
  console.log('Health check endpoint called');
  res.json({
    status: 'ok',
    service: 'customer-screen-bff',
    version: process.env.npm_package_version ?? '0.0.0',
    stage: process.env.STAGE ?? 'local',
    timestamp: new Date().toISOString(),
  });
});
