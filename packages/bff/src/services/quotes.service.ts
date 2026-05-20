import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import { getStartDate60DaysAgo} from "../utils/date"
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

    logger.debug('fetchQuoteFollowUpActivities query', { accountId, startDate });

    const response = await v2.get(
        `sales-quote-service/salesQuotes?$filter=${filter}&$select=${select}&$orderby=adminData/createdOn desc`,
    );

    return response.data.value;
}

