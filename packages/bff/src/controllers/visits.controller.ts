import { Request, Response } from 'express';
import { fetchFieldRepVisits } from '../services/visits.service';
import { logger } from '../config/logger';

export async function getFieldRepVisits(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getFieldRepVisits called', { id });

  try {
    const result = await fetchFieldRepVisits(id);

    logger.info('getFieldRepVisits success', { id });
    res.json(result);

  } catch (error: any) {
    logger.error('getFieldRepVisits failed', { id, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to fetch field rep visits',
      },
    });
  }
}