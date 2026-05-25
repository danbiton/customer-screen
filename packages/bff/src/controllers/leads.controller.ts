import { Request, Response } from 'express';
import { fetchOpenLeads } from '../services/leads.service';
import { logger } from '../config/logger';
import { OpenLead } from '@customer-screen/shared-types';

export async function getOpenLeads(req: Request, res: Response) {
  const { id } = req.params;

  logger.info('getOpenLeads called', { id });

  try {
    const leads: OpenLead[] = await fetchOpenLeads(id);
    logger.info('getOpenLeads success', { id });
    res.json(leads);
  } catch (error: any) {
    logger.error('getOpenLeads failed', { id, error: error.message });
    res.status(error.sapStatus ?? 500).json({ error });
  }
}