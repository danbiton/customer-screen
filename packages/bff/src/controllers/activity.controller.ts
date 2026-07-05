import { Request, Response } from 'express';
import { postPhoneCall, postReminderTask } from '../services/activity.service';
import { logger } from '../config/logger';
import { CreatePhoneCallSchema } from '../validation/activity/phone-call.schema';
import { CreateReminderTaskSchema } from '../validation/activity/reminder-task.schema';
// import { CreateQuoteFollowUpSchema } from '../validation/activity/quote-followup.schema';
import { BffError } from '../utils/errors';


export async function createPhoneCall(req: Request, res: Response) {
  const body = CreatePhoneCallSchema.parse(req.body);

  try {
    const result = await postPhoneCall(body);
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createPhoneCall failed', { accountId: body.accountId, error: error.message });
    res.status(error.sapStatus ?? 500).json({ error: new BffError('SAP_ERROR', 'Failed to create phone call', error.response?.status) });
  }
}

// export async function createQuoteFollowUp(req: Request, res: Response) {
//   const body = CreateQuoteFollowUpSchema.parse(req.body);
//   try {
//     const result = await postQuoteFollowUp(body);
//     res.status(201).json(result);
//   } catch (error: any) {
//     logger.error('createQuoteFollowUp failed', { accountId: body.accountId, error: error.message });
//     res.status(error.sapStatus ?? 500).json({ error: new BffError('SAP_ERROR', 'Failed to create quote follow-up task', error.response?.status) });
//   }
// }

export async function createReminderTask(req: Request, res: Response) {
  const body = CreateReminderTaskSchema.parse(req.body);

  try {
    const result = await postReminderTask(body);
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createReminderTask failed', { accountId: body.accountId, error: error.message });
    res.status(error.sapStatus ?? 500).json({ error: new BffError('SAP_ERROR', 'Failed to create reminder task', error.response?.status) });
  }
}
