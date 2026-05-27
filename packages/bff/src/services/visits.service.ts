import { SapV2Client } from '../sap/client';
import { logger } from '../config/logger';
import {SapVisitsSchema} from "../validation/visits/visits.schema"
import { BffError } from '../utils/errors';

export async function fetchFieldRepVisits(accountId: string) {
  const v2 = await SapV2Client.getInstance();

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
    throw new BffError('SAP_VISITS_FAILED', 'Failed to fetch field rep visits', error.response?.status);
  }
}