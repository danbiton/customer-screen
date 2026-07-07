'use strict';

import express, { NextFunction, Request, Response } from 'express';
import pinoHttp from 'pino-http';
import { healthRouter } from './routes/health';
import { accountRouter } from './routes/account';
import cors from 'cors'
import { activityRouter } from './routes/activity';
import { quotesRouter } from "./routes/quotes"
import { visitsRouter } from './routes/visits';
import { leadsRouter } from './routes/leads';
import { contactsRouter } from './routes/contacts';
import { employeesRouter } from './routes/employees';
import { logger, pinoLogger } from './config/logger';
import {interactionsRouter} from './routes/interactions';
import { apiKeyGuard } from './middleware/apiKeyGuard';

export function createApp(): express.Application {
  const app = express();

  // ── Middleware ─────────────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(
    pinoHttp({
      logger: pinoLogger,
      // Never log Authorization headers or credentials
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    }),
  );

  app.use(cors({
    origin: 'http://localhost:3000'
  }))

  // ── Routes ─────────────────────────────────────────────────────────────────
  app.use('/api', healthRouter);

  app.use(apiKeyGuard);

  
  app.use('/api/account', accountRouter)
  app.use('/api/activity', activityRouter)
  app.use('/api/quotes', quotesRouter);
  app.use('/api/visits', visitsRouter)
  app.use('/api/leads', leadsRouter);
  app.use('/api/contacts', contactsRouter);
  app.use('/api/employees', employeesRouter);
  app.use('/api/interactions', interactionsRouter);

  // ── 404 ────────────────────────────────────────────────────────────────────
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });

  // ── Error handler ──────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    logger.error('Unhandled error', { err: err.message });
    res
      .status(500)
      .json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
  });

  return app;
}
