import { Request, Response } from 'express';
import { fetchRecentInteractions } from '../services/interactions.service';
import { logger } from '../config/logger';
import { RecentInteraction } from '@customer-screen/shared-types';

export async function getRecentInteractions(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getRecentInteractions called', { id });

  try {
    const interactions: RecentInteraction[] = await fetchRecentInteractions(id);
    logger.info('getRecentInteractions success', { id, count: interactions.length });
    res.json(interactions);
  } catch (error: any) {
    logger.error('getRecentInteractions failed', { id, error: error.message });
    res.status(error.sapStatus ?? 500).json({ error });
  }
}