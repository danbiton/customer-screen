import { Request, Response } from 'express';
import { postPhoneCall, postQuoteFollowUp, postReminderTask } from '../services/activity.service';
import { logger } from '../config/logger';
import { CreatePhoneCallSchema } from '../validation/activity/phone-call.schema';
import { CreateReminderTaskSchema } from '../validation/activity/reminder-task.schema';
import { makeBffError } from '../utils/errors';


export async function createPhoneCall(req: Request, res: Response) {
  console.log("req:", req.body)
  const body = CreatePhoneCallSchema.parse(req.body);
  console.log("body: ", body);


  try {
    const result = await postPhoneCall(body);
    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createPhoneCall failed', { accountId: body.accountId, error: error.message });
    res.status(error.sapStatus ?? 500).json(makeBffError('SAP_ERROR', 'Failed to create phone call', error.response?.status));
  }
}
export async function createQuoteFollowUp(req: Request, res: Response) {
  const { accountId, quotationNumber } = req.body;



  try {
    const result = await postQuoteFollowUp(req.body);


    res.status(201).json(result);

  } catch (error: any) {
    logger.error('createQuoteFollowUp failed', { accountId, error: error.message });

   res.status(error.sapStatus ?? 500).json(makeBffError('SAP_ERROR', 'Failed to create quote follow-up task', error.response?.status));
  }
}

export async function createReminderTask(req: Request, res: Response) {


  const body = CreateReminderTaskSchema.parse(req.body)
  console.log("body: ", body)
  try {
    const result = await postReminderTask(body);


    res.status(201).json(result);

  } catch (error: any) {
    // logger.error('createReminderTask failed', { accountId, error: error.message });

    res.status(error.sapStatus ?? 500).json(makeBffError('SAP_ERROR', 'Failed to create reminder task', error.response?.status));
  }


}