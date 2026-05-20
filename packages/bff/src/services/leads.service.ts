import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import { getStartDate60DaysAgo } from '../utils/date';

export async function fetchOpenLeads(accountId: string) {
    const secrets = await getSecrets();
    const v2 = getC4cClient(
        process.env.SAP_V2_BASE_URL ?? '',
        secrets.V2Credentials,
    );

    const startDate = getStartDate60DaysAgo();

    const filter = `account/id eq '${accountId}' and status eq '1' and adminData/createdOn ge ${startDate}`;
    const select = `adminData/updatedOn,owner,name,origin,lifeCycleStatus`;

    logger.debug('fetchOpenLeads query', { accountId, startDate });

    const response = await v2.get(
        `lead-service/leads?$filter=${filter}&$select=${select}&$orderby=adminData/updatedOn desc`,
    );

    return response.data.value;
}

