/**
 * SSM Parameter Store loader for email configuration.
 *
 * Loads the email/from-address and email/fixed-recipients parameters once per
 * cold start. In local dev, set MAIL_FROM and optionally FIXED_RECIPIENTS
 * (JSON array string) to skip the SSM call.
 */
import { SSMClient, GetParametersByPathCommand } from '@aws-sdk/client-ssm';

export interface EmailConfig {
  fromAddress: string;
  fixedRecipients: string[];
}

let _emailConfig: EmailConfig | null = null;

const client = new SSMClient({});

export async function getEmailConfig(): Promise<EmailConfig> {
  if (_emailConfig) return _emailConfig;

  // Local dev fallback — avoids needing real SSM access
  if (process.env.MAIL_FROM) {
    _emailConfig = {
      fromAddress: process.env.MAIL_FROM,
      fixedRecipients: process.env.FIXED_RECIPIENTS
        ? (JSON.parse(process.env.FIXED_RECIPIENTS) as string[])
        : [],
    };
    return _emailConfig;
  }

  const stage = process.env.STAGE ?? 'dev';
  const result = await client.send(
    new GetParametersByPathCommand({
      Path: `/customer-screen/${stage}/email/`,
      WithDecryption: false,
    }),
  );

  const params = result.Parameters ?? [];
  const get = (suffix: string): string =>
    params.find((p) => p.Name?.endsWith(suffix))?.Value ?? '';

  _emailConfig = {
    fromAddress: get('from-address'),
    fixedRecipients: JSON.parse(get('fixed-recipients') || '[]') as string[],
  };

  return _emailConfig;
}

/** Reset cached config — only used in tests. */
export function _resetEmailConfig(): void {
  _emailConfig = null;
}
