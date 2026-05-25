import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import { QuoteFollowUpsResponseSchema } from '../validation/quotes/quotes.schema';
import { makeBffError } from '../utils/errors';
export async function fetchQuoteFollowUpActivities(accountId: string) {
    const secrets = await getSecrets();
    const v2 = getC4cClient(
        process.env.SAP_V2_BASE_URL ?? '',
        secrets.V2Credentials,
    );

    const startDate = getStartDate60DaysAgo();

    const filter = `account/partyId eq '${accountId}' and lifeCycleStatus eq 'OPEN' and adminData/createdOn ge ${startDate}`;
    const select = `displayId,documentDate,totalValues,owner,lifeCycleStatus,progressStatus,validityPeriod`;
    logger.info('select:' , {select});

   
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
    throw makeBffError('SAP_QUOTES_FAILED', 'Failed to fetch quote follow-up activities', error.response?.status);
  }
}

function getStartDate60DaysAgo(): string {
    const date = new Date();
    date.setDate(date.getDate() - 60);
    date.setHours(0, 0, 0, 0);
    return date.toISOString();
}
