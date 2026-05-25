import { getC4cClient } from '../sap/client';
import { getSecrets } from '../config/secrets';
import { logger } from '../config/logger';
import {SapVisitsSchema} from "../validation/visits/visits.schema"
import { makeBffError } from '../utils/errors';

export async function fetchFieldRepVisits(accountId: string) {
  const secrets = await getSecrets();
  const v2 = getC4cClient(
    process.env.SAP_V2_BASE_URL ?? '',
    secrets.V2Credentials,
  );

  logger.debug('fetchFieldRepVisits query', { accountId });

  try {
    const response = await v2.get(
      `visit-service/visits?$filter=account/id eq '${accountId}'`,
    );
    return SapVisitsSchema.parse(response.data.value);
  } catch (error: any) {
    logger.error('Failed to fetch field rep visits', {
      accountId,
      error: error.response?.data ?? error.message,
    });
    throw makeBffError('SAP_VISITS_FAILED', 'Failed to fetch field rep visits', error.response?.status);
  }
}