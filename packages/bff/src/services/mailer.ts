/**
 * SES mailer service.
 *
 * Sends transactional emails via Amazon SES. Recipients are the union of the
 * fixed distribution list (loaded from SSM) and any per-call extras passed in
 * via `to`. Duplicate addresses are silently deduplicated.
 *
 * Returns true when an email was dispatched, false when skipped (no sender
 * configured or no recipients — both are valid in local dev).
 *
 * Post-deploy manual steps (after first CDK deploy):
 *   1. Set SSM /customer-screen/<stage>/email/from-address to a verified SES
 *      sender address or domain identity (see open question O-4).
 *   2. Set SSM /customer-screen/<stage>/email/fixed-recipients to a JSON array
 *      of recipient addresses, e.g. '["team@example.com"]' (see open question O-3).
 */
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { getEmailConfig } from '../config/ssm';

export interface SendMailOptions {
  /** Per-request recipient addresses merged with the fixed distribution list. */
  to?: string[];
  subject: string;
  htmlBody: string;
  textBody: string;
}

let _sesClient: SESClient | null = null;

function getSesClient(): SESClient {
  if (!_sesClient) {
    _sesClient = new SESClient({});
  }
  return _sesClient;
}

export async function sendMail(options: SendMailOptions): Promise<boolean> {
  const config = await getEmailConfig();

  if (!config.fromAddress) {
    return false;
  }

  const toAddresses = [...new Set([...config.fixedRecipients, ...(options.to ?? [])])];

  if (toAddresses.length === 0) {
    return false;
  }

  await getSesClient().send(
    new SendEmailCommand({
      Source: config.fromAddress,
      Destination: { ToAddresses: toAddresses },
      Message: {
        Subject: { Data: options.subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: options.htmlBody, Charset: 'UTF-8' },
          Text: { Data: options.textBody, Charset: 'UTF-8' },
        },
      },
    }),
  );

  return true;
}

/** Reset cached SES client — only used in tests. */
export function _resetMailer(): void {
  _sesClient = null;
}
