import { randomUUID } from 'crypto';
import { BffError as IBffError } from '@customer-screen/shared-types';

export class BffError extends Error implements IBffError {
  readonly code: string;
  readonly traceId: string;
  readonly sapStatus: number | undefined;

  constructor(code: string, message: string, sapStatus?: number) {
    super(message);
    this.name = 'BffError';
    this.code = code;
    this.traceId = randomUUID();
    this.sapStatus = sapStatus;
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      traceId: this.traceId,
      sapStatus: this.sapStatus,
    };
  }
}
