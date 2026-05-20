import { Request, Response } from 'express';
import { fetchQuoteFollowUpActivities } from "../services/quotes.service";
import { logger } from '../config/logger';

export async function getQuoteFollowUpActivities(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getQuoteFollowUpActivities called', { id });

  try {
    const result = await fetchQuoteFollowUpActivities(id);

    logger.info('getQuoteFollowUpActivities success', { id });
    res.json(result);

  } catch (error: any) {
    logger.error('getQuoteFollowUpActivities failed', { id, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to fetch quote follow-up activities',
      },
    });
  }
}