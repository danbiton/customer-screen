import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import { sendMail } from './mailer';

interface PhoneCallInput {
  accountId: string;
  contactId: string;
  phoneNumber: string;
  direction: 'in' | 'out';
  subject?: string;

}

export async function postPhoneCall(body: PhoneCallInput) {
  const { accountId, contactId, phoneNumber, direction, subject } = body;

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

  // ---- EMAIL ----
  const emailContent = {
    subject: 'Phone Call Created',

    htmlBody: `
      <h2>Phone call created</h2>
      <p><b>Subject:</b> ${payload.subject}</p>
      <p><b>Phone:</b> ${phoneNumber}</p>
      <p><b>Direction:</b> ${payload.direction}</p>
      <p><b>Account:</b> ${accountId}</p>
      <p><b>Contact:</b> ${contactId}</p>
    `,

    textBody: `
      Phone call created

      Subject: ${payload.subject}
      Phone: ${phoneNumber}
      Direction: ${payload.direction}
      Account: ${accountId}
      Contact: ${contactId}
    `,
  };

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
interface QuoteFollowUpInput {
  accountId: string;
  contactId: string;
  quoteNumber?: string;
  notes?: string;
  dueDateTime?: string;
}

export async function postQuoteFollowUp(input: QuoteFollowUpInput) {
  const { accountId, contactId, quoteNumber, notes, dueDateTime } = input;

  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );

  const payload = {
    description: quoteNumber ? `Quote Follow-Up: ${quoteNumber}` : 'Quote Follow-Up',
    account: { id: accountId },
    primaryContact: { id: contactId },
    distributionChannel: 'DC01',
    division: '00',
    startDateTime: new Date().toISOString(),
    // dueDateTime: dueDateTime ?? getNextBusinessDay(),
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