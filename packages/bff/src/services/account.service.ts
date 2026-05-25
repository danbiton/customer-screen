import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { AccountSchema } from '../validation/account/account.schema';
import { makeBffError } from '../utils/errors';
import { logger } from '../config/logger';
import { Account } from '@customer-screen/shared-types';


export async function fetchAccount(id: string) {

    const secrets = await getSecrets();

    const v2 = getC4cClient(
        process.env.SAP_V2_BASE_URL ?? '',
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
        throw makeBffError('SAP_ACCOUNT_FAILED', 'Failed to fetch account', error.response?.status);
    }

}