/**
 * Lambda entry point.
 *
 * @vendia/serverless-express wraps the Express app so the same code runs
 * locally via `node src/server.ts` and on Lambda via this handler.
 */
import serverlessExpress from '@vendia/serverless-express';
import { createApp } from './app';

const app = createApp();

// Secrets are loaded lazily on first request (cached on module scope in
// src/config/secrets.ts). This keeps cold-start time minimal while still
// warming the cache after the first request.
export const handler = serverlessExpress({ app });
