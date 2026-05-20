import { Request, Response } from 'express';
import { fetchOpenLeads } from '../services/leads.service';
import { logger } from '../config/logger';

export async function getOpenLeads(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getOpenLeads called', { id });

  try {
    const result = await fetchOpenLeads(id);

    logger.info('getOpenLeads success', { id });
    res.json(result);

  } catch (error: any) {
    logger.error('getOpenLeads failed', { id, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to fetch open leads',
      },
    });
  }
}