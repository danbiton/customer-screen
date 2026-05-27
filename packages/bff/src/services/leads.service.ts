import { getV2Client } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';
import { logger } from '../config/logger';
import { getDaysAgo } from '../utils/date';
import { OpenLeadsSchema } from "../validation/leads/leads.schema";
import { BffError } from '../utils/errors';

export async function fetchOpenLeads(accountId: string) {
    const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
    const v2 = getV2Client(
        sapConfig.v2BaseUrl,
        secrets.V2Credentials,
    );

    const startDate = getDaysAgo(60);

    const filter = `account/id eq '${accountId}' and status eq '1' and adminData/createdOn ge ${startDate}`;
    const select = `adminData/updatedOn,owner,name,origin,lifeCycleStatus`;

    logger.debug('fetchOpenLeads query', { accountId, startDate });

    try {
        const response = await v2.get(
            `lead-service/leads?$filter=${filter}&$select=${select}&$orderby=adminData/updatedOn desc`,
        );
        return OpenLeadsSchema.parse(response.data.value);
    } catch (error: any) {
        logger.error('Failed to fetch open leads', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        throw new BffError('SAP_LEADS_FAILED', 'Failed to fetch open leads', error.response?.status);
    }
}

