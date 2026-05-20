import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';

export async function fetchFieldRepVisits(accountId: string) {
  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );

  logger.debug('fetchFieldRepVisits query', { accountId });

  const response = await v2.get(
    `visit-service/visits?$filter=account/id eq '${accountId}'`,
  );

  return response.data.value;
}