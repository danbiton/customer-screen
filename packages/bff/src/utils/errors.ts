import { randomUUID } from 'crypto';
import { BffError } from '@customer-screen/shared-types';

export function makeBffError(code: string, message: string, sapStatus?: number): BffError {
  return {
    code,
    message,
    traceId: randomUUID(),
    sapStatus,
  };
}