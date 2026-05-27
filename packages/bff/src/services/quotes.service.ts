import { getV2Client } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';
import { logger } from '../config/logger';
import { QuoteFollowUpsResponseSchema } from '../validation/quotes/quotes.schema';
import { BffError } from '../utils/errors';
import { getDaysAgo } from '../utils/date';
export async function fetchQuoteFollowUpActivities(accountId: string) {
  const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
  const v2 = getV2Client(
    sapConfig.v2BaseUrl,
    secrets.V2Credentials,
  );

  const startDate = getDaysAgo(60);

  const filter = `account/partyId eq '${accountId}' and lifeCycleStatus eq 'OPEN' and adminData/createdOn ge ${startDate}`;
  const select = `displayId,documentDate,totalValues,owner,lifeCycleStatus,progressStatus,validityPeriod`;
  logger.info('select:', { select });


  try {
    const response = await v2.get(
      `sales-quote-service/salesQuotes?$filter=${filter}&$select=${select}&$orderby=adminData/createdOn desc`,
    );
    return QuoteFollowUpsResponseSchema.parse(response.data.value);
  } catch (error: any) {
    logger.error('Failed to fetch quote follow-up activities', {
      accountId,
      error: error.response?.data ?? error.message,
    });
    throw new BffError('SAP_QUOTES_FAILED', 'Failed to fetch quote follow-up activities', error.response?.status);
  }
}

