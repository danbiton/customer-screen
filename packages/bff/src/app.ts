'use strict';

import express, { NextFunction, Request, Response } from 'express';
import pinoHttp from 'pino-http';
import { healthRouter } from './routes/health';
import { accountRouter } from './routes/account';
import cors from 'cors'
import { activityRouter } from './routes/activity';
import { quotesRouter} from "./routes/quotes"

export function createApp(): express.Application {
  const app = express();

  // ── Middleware ─────────────────────────────────────────────────────────────
  app.use(express.json({ limit: '1mb' }));
  app.use(
    pinoHttp({
      level: process.env.LOG_LEVEL ?? 'info',
      // Never log Authorization headers or credentials
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    }),
  );

  //cors
  app.use(cors({
  origin: 'http://localhost:3000'
}))

  // ── Routes ─────────────────────────────────────────────────────────────────
  app.use('/api', healthRouter);
  app.use('/account', accountRouter)
  app.use('/activity', activityRouter)
  app.use('/quotes', quotesRouter);
  app.use('/api/account', accountRouter)
  app.use('/api/activity', activityRouter)
  app.use('/api/quotes', quotesRouter);
  app.use('/api/visits', visitsRouter )
  app.use('/api/leads', leadsRouter);


  // TODO (M1+): wire in account, contacts, interactions, quotes, visits, leads,
  //             financial, collections, industries, tasks routers here.

  // ── 404 ────────────────────────────────────────────────────────────────────
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });

  // ── Error handler ──────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res
      .status(500)
      .json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
  });

  return app;
}
