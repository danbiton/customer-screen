import { getV2Client } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';
import { logger } from '../config/logger';
import { sendMail } from './mailer';
import { PhoneCallRequest, ReminderTaskRequest } from "@customer-screen/shared-types";
import { phoneCallCreatedEmail } from '../templates/email/phone-call-created';
import { getNextBusinessDay } from '../utils/date';
import { TaskPriority, TaskCategory, TaskStatus, DistributionChannel, Division } from "@customer-screen/shared-types"
import { QUOTE_FOLLOW_UP_THRESHOLD } from '../sap/constants';
import { BffError } from '../utils/errors';



export async function postPhoneCall(body: PhoneCallRequest) {
  const { accountId, contactId, phoneNumber, direction, subject, quotationValue } = body;

  const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
  const v2 = getV2Client(
    sapConfig.v2BaseUrl,
    secrets.V2Credentials,
  );

  const payload = {
    startDateTime: new Date().toISOString(),
    subject: subject,
    phoneNumber: phoneNumber,
    direction: direction === 'in' ? 'INBOUND' : 'OUTBOUND',
    account: { id: accountId },
    contact: { id: contactId },
  };

  logger.debug('postPhoneCall payload', { payload });

  let response;

  try {
    response = await v2.post('phone-service/phoneCalls', payload);

    logger.info('Phone call created successfully', { accountId, contactId });

    if (quotationValue && quotationValue > QUOTE_FOLLOW_UP_THRESHOLD) {
      try {
        await postQuoteFollowUp(body);
      } catch (error: any) {
        logger.error('Failed to create quote follow-up task', {
          accountId,
          error: error.message,
        });

      }
    }

  } catch (error: any) {
    logger.error('Failed to create phone call', {
      accountId,
      error: error.response?.data ?? error.message,
    });
    throw new BffError('SAP_PHONE_CALL_FAILED', 'Failed to create phone call', error.response?.status);
  }

  const emailContent = phoneCallCreatedEmail({
    subject: payload.subject,
    phoneNumber: payload.phoneNumber ?? '',
    direction: payload.direction,
    accountId,
    contactId,
  });

  try {
    const emailSent = await sendMail(emailContent);
    logger.info('Email send result', { emailSent });
  } catch (error: any) {
    logger.error('Failed to send email', { error: error.message });

  }

  return response.data;
}

export async function postQuoteFollowUp(body: Pick<PhoneCallRequest, 'accountId' | 'contactId' | 'notes'>) {
  const { accountId, contactId, notes } = body;

  const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
  const v2 = getV2Client(
    sapConfig.v2BaseUrl,
    secrets.V2Credentials,
  );

  const payload = {
    account: { id: accountId },
    primaryContact: { id: contactId },
    distributionChannel: DistributionChannel.DC01,
    division: Division.DEFAULT,
    startDateTime: new Date().toISOString(),
    dueDateTime: getNextBusinessDay(),
    priority: TaskPriority.URGENT,
    status: TaskStatus.OPEN,
    taskCategory: TaskCategory.QUOTE_FOLLOW_UP,
    isMandatory: true,
    notes: notes ? [{ content: notes }] : [],
  };

  try {
    const response = await v2.post('task-service/tasks', payload);
    return response.data;
  } catch (error: any) {
    logger.error('Failed to create quote follow-up', {
      accountId,
      error: error.response?.data ?? error.message,
    });
    throw new BffError('SAP_QUOTE_FOLLOW_UP_FAILED', 'Failed to create quote follow-up task', error.response?.status);
  }
}

export async function postReminderTask(body: ReminderTaskRequest) {
  const { accountId, contactId, dueDateTime, notes } = body;

  const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
  const v2 = getV2Client(
    sapConfig.v2BaseUrl,
    secrets.V2Credentials,
  );

  const payload = {
    account: { id: accountId },
    primaryContact: { id: contactId },
    distributionChannel: DistributionChannel.DC01,
    division: Division.DEFAULT,
    startDateTime: new Date().toISOString(),
    dueDateTime: dueDateTime ? dueDateTime : getNextBusinessDay(),
    priority: TaskPriority.URGENT,
    status: TaskStatus.OPEN,
    taskCategory: TaskCategory.SALES_REP_ACTIVITY,
    isMandatory: true,
    notes: notes ? [{ content: notes }] : [],
  };

  logger.debug('postReminderTask payload', { payload });

  try {
    const response = await v2.post('task-service/tasks', payload);
    return response.data;
  } catch (error: any) {
    logger.error('Failed to create reminder task', {
      accountId,
      error: error.response?.data ?? error.message,
    });
    throw new BffError('SAP_REMINDER_TASK_FAILED', 'Failed to create reminder task', error.response?.status);
  }
}