import { SapV2Client } from '../sap/client';
import { logger } from '../config/logger';
import { getDaysAgo } from '../utils/date';
import { OpenLeadsSchema } from "../validation/leads/leads.schema";
import { BffError } from '../utils/errors';
import type {OpenLead} from '@customer-screen/shared-types'
export async function fetchOpenLeads(accountId: string): Promise<OpenLead[]> {
    const v2 = await SapV2Client.getInstance();

    const startDate = getDaysAgo(60);

    const filter = `account/id eq '${accountId}' and status eq '1' and adminData/createdOn ge ${startDate}`;
    // const select = `adminData/updatedOn,owner,name,origin,lifeCycleStatus`;

    logger.debug('fetchOpenLeads query', { accountId, startDate });

    try {
        const response = await v2.get(
            `lead-service/leads?$filter=${filter}&$orderby=adminData/updatedOn desc`,
        );
        logger.debug("leads: ", response.data.value);
        return OpenLeadsSchema.parse(response.data.value);
        
    } catch (error: any) {
        logger.error('Failed to fetch open leads', {
            accountId,
            error: error.response?.data ?? error.message,
        });
        throw new BffError('SAP_LEADS_FAILED', 'Failed to fetch open leads', error.response?.status);
    }
}

