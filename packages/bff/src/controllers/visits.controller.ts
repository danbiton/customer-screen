import { Request, Response } from 'express';
import { fetchFieldRepVisits } from '../services/visits.service';
import { logger } from '../config/logger';
import { Visit } from '@customer-screen/shared-types';

export async function getFieldRepVisits(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getFieldRepVisits called', { id });

  try {
    const sapVisits: Visit[] = await fetchFieldRepVisits(id);

    logger.info('getFieldRepVisits success', { id });
    res.json(sapVisits);

  } catch (error: any) {
    logger.error('getFieldRepVisits failed', { id, error: error.message });

    res.status(error.sapStatus ?? 500).json({ error })
  }
}