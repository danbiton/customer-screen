import { Request, Response } from 'express';
import { fetchQuoteFollowUpActivities } from "../services/quotes.service";
import { logger } from '../config/logger';
import {QuoteFollowUpRow} from '@customer-screen/shared-types';
export async function getQuoteFollowUpActivities(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getQuoteFollowUpActivities called', { id });

  try {
    const quotes: QuoteFollowUpRow[]= await fetchQuoteFollowUpActivities(id);

    logger.info('getQuoteFollowUpActivities success', { id });
    res.json(quotes);

  } catch (error: any) {
    logger.error('getQuoteFollowUpActivities failed', { id, error: error.message });

    res.status(error.sapStatus ?? 500).json({ error });
  }
}