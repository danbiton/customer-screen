import { Request, Response } from 'express';
import { fetchAccount } from '../services/account.service';
import { Account } from '@customer-screen/shared-types';
import { logger } from '../config/logger';

export async function getAccountById(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const account: Account = await fetchAccount(id);
    res.json(account)
    
  } catch (error: any) {
    logger.error('getAccountById failed', { id, error: error.message });
    res.status(error.sapStatus ?? 500).json({ error });
  }
}
