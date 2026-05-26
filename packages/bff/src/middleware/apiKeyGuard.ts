import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { BffError } from '../utils/errors';

export function apiKeyGuard(req: Request, res: Response, next: NextFunction) {
  const expectedKey = process.env.BFF_API_KEY;
  const stage = process.env.STAGE ?? 'local';

  if (!expectedKey) {
    if (stage === 'local') return next();
    logger.error('BFF_API_KEY is not set in a non-local stage');
    return res.status(500).json({ error: new BffError('MISSING_API_KEY', 'Server misconfiguration') });
  }

  const providedKey = req.headers['x-api-key'];
  if (providedKey !== expectedKey) {
    logger.warn('Rejected request — invalid or missing x-api-key', { path: req.path });
    return res.status(401).json({ error: new BffError('INVALID_API_KEY', 'Invalid or missing API key') });
  }

  next();
}
