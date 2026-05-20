import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import { sendMail } from './mailer';
import {PhoneCallRequest, ReminderTaskRequest} from "../../../shared-types/src/index";
import { phoneCallCreatedEmail } from '../templates/email/phone-call-created';
import { getNextBusinessDay } from '../utils/date';

export async function postPhoneCall(body: PhoneCallRequest) {
  const { accountId, contactId, phoneNumber, direction, subject, quotationValue } = body;

  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );


  const payload = {
    startDateTime: new Date().toISOString(),
    subject: subject ?? 'Phone Call',
    phoneNumber: phoneNumber,
    direction: direction === 'in' ? 'INBOUND' : 'OUTBOUND',
    account: { id: accountId },
    contact: { id: contactId },
  };

  logger.debug('postPhoneCall payload', { payload });

  let response;

  try {
    response = await v2.post(
      'phone-service/phoneCalls',
      payload,
    );

    logger.info(
      'Phone call created successfully',
      {
        accountId,
        contactId,
      },
    );
  } catch (error: any) {
    logger.error(
      'Failed to create phone call',
      {
        accountId,
        error:
          error.response?.data ??
          error.message,
      },
    );

    throw error;
  }
  if(quotationValue && quotationValue > 1500){
    await postQuoteFollowUp(body)
  }

 const emailContent =
  phoneCallCreatedEmail({
    subject: payload.subject,
    phoneNumber: payload.phoneNumber ?? '',
    direction: payload.direction,
    accountId,
    contactId,
  });

  try {
    const emailSent =
      await sendMail(emailContent);

    logger.info(
      'Email send result',
      { emailSent },
    );
  } catch (error: any) {
    logger.error(
      'Failed to send email',
      {
        error:
          error.message,
      },
    );

  }
  return response.data;
}


export async function postQuoteFollowUp(body: PhoneCallRequest ) {
  const { accountId, contactId, quotationValue, notes } = body;

  logger.info('the quote value is:', {quotationValue})

  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );

  const payload = {
    description: "Test for tracking quotes above 1500 ILS",
    account: { id: accountId },
    primaryContact: { id: contactId },
    distributionChannel: 'DC01',
    division: '00',
    startDateTime: new Date().toISOString(),
    dueDateTime: new Date().toISOString(),
    priority: 'URGENT',
    status: 'OPEN',
    taskCategory: 'Z1124',
    isMandatory: true,
    notes: notes ? [{ content: notes }] : [],
  };

  logger.debug('postQuoteFollowUp payload', { payload });

  const response = await v2.post('task-service/tasks', payload);
  return response.data;
}

export async function postReminderTask(body:ReminderTaskRequest){

   const { accountId, contactId, dueDateTime, notes } = body;

 

  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );
    const payload = {
    description: 'Customer follow-up reminder for quotation',
    account: { id: accountId },
    primaryContact: { id: contactId },
    distributionChannel: 'DC01',
    division: '00',
    startDateTime: new Date().toISOString(),
    dueDateTime: dueDateTime ? dueDateTime : getNextBusinessDay() ,
    priority: 'URGENT',
    status: 'OPEN',
    taskCategory: 'Z1116',
    isMandatory: true,
    notes: notes ? [{ content: notes }] : [],
  };
  logger.debug('postReminderTask payload', { payload });

  const response = await v2.post('task-service/tasks', payload);
  return response.data;


}