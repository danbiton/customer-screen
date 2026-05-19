import { Request, Response } from 'express';
import { postPhoneCall, postQuoteFollowUp } from '../services/activity.service';
import { logger } from '../config/logger';

export async function createPhoneCall(req: Request, res: Response) {
  const { accountId, contactId,phoneNumber, direction, subject } = req.body;

  logger.info('createPhoneCall called', { accountId, direction });

  try {
    const result = await postPhoneCall({ accountId, contactId, phoneNumber, direction, subject });

    logger.info('createPhoneCall success', { accountId });
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createPhoneCall failed', { accountId, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to create phone call',
      },
    });
  }
}
export async function createQuoteFollowUp(req: Request, res: Response) {
  const { accountId, contactId, quoteNumber, notes, dueDateTime } = req.body;

  logger.info('createQuoteFollowUp called', { accountId, quoteNumber });

  try {
    const result = await postQuoteFollowUp({ accountId, contactId, quoteNumber, notes, dueDateTime });

    logger.info('createQuoteFollowUp success', { accountId });
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createQuoteFollowUp failed', { accountId, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to create quote follow-up task',
      },
    });
  }
}