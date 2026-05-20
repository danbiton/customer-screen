import { Request, Response } from 'express';
import { postPhoneCall, postQuoteFollowUp, postReminderTask } from '../services/activity.service';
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
  const { accountId, quotationNumber } = req.body;

  logger.info('createQuoteFollowUp called', { accountId, quotationNumber });

  try {
    const result = await postQuoteFollowUp(req.body);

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
export async function createReminderTask(req: Request, res: Response){
  const {accountId, notes, dueDate, employeeId} = req.body;
  logger.info('createReminderTask called', { accountId, notes, dueDate, employeeId });

  try {
    const result = await postReminderTask(req.body);

    logger.info('createReminderTask success', { accountId });
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createReminderTask failed', { accountId, error: error.message });

    res.status(500).json({
      error: {
        code: 'SAP_ERROR',
        message: 'Failed to create reminder task',
      },
    });
  }


}