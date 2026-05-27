import { getV2Client } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';
import { AccountSchema } from '../validation/account/account.schema';
import { BffError } from '../utils/errors';
import { logger } from '../config/logger';
import { Account } from '@customer-screen/shared-types';


export async function fetchAccount(id: string) {

    const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);

    const v2 = getV2Client(
        sapConfig.v2BaseUrl,
        secrets.V2Credentials,
    );
    try {
        const response = await v2.get(
            `account-service/accounts?$filter=id eq '${id}'`,
        );
        const account: Account = response.data.value[0];
        return AccountSchema.parse(account);
    } catch (error: any) {
        logger.error('Failed to fetch account', {
            id,
            error: error.response?.data ?? error.message,
        });
        throw new BffError('SAP_ACCOUNT_FAILED', 'Failed to fetch account', error.response?.status);
    }

}