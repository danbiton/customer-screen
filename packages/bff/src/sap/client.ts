/**
 * SAP HTTP client (axios).
 *
 * - Uses a keep-alive HTTPS agent so warm Lambdas reuse TLS sessions → large p95 win.
 * - Singleton per Lambda execution environment (cached on module scope).
 * - Retries 502/503/504/ECONNRESET once with exponential backoff; never retries 4xx.
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import https from 'https';
import { logger } from '../config/logger';
import { getSecrets } from '../config/secrets';
import { getSapConfig } from '../config/ssm';




interface SapClientOptions {
  baseUrl: string;
  username: string;
  password: string;
  /** Optional static API-Key header (used by phone-service / task-service) */
  apiKey?: string;
}

const RETRYABLE_STATUS = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [200, 600];

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const axiosErr = err as AxiosError;
      const status = axiosErr.response?.status;
      const isRetryable =
        (status !== undefined && RETRYABLE_STATUS.has(status)) ||
        axiosErr.code === 'ECONNRESET';

      if (!isRetryable || attempt === RETRY_DELAYS_MS.length) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
      lastError = err;
    }
  }
  throw lastError;
}

export function createSapClient(opts: SapClientOptions): AxiosInstance {
  const instance = axios.create({
    baseURL: opts.baseUrl,
    httpsAgent: new https.Agent({ keepAlive: true }),
    auth: { username: opts.username, password: opts.password },
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(opts.apiKey ? { APIKey: opts.apiKey } : {}),
    },
    timeout: 25_000,
  });



  // ── Request interceptor ─────────────────────────
  instance.interceptors.request.use((config) => {

    logger.info('SAP request', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
    });

    return config;
  });

  // ── Response interceptor ───────────────────────
  instance.interceptors.response.use(
    (response) => {

      logger.info('SAP response', {
        method: response.config.method?.toUpperCase(),
        url: response.config.url,
        status: response.status,
      });

      return response;
    },

    (error) => {

      logger.error('SAP request failed', {
        method: error.config?.method?.toUpperCase(),
        url: error.config?.url,
        status: error.response?.status,
        error: error.message,
        data: error.response?.data,
      });

      return Promise.reject(error);
    },
  );


  // Wrap every request in the retry logic
  const original = instance.request.bind(instance);
  instance.request = (config) => withRetry(() => original(config));

  return instance;
}

// ── Singleton clients (one per cold start) ────────────────────────────────────

export class SapV2Client {
  private static _instance: AxiosInstance | null = null;

  static async getInstance(): Promise<AxiosInstance> {
    if (!SapV2Client._instance) {
      const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
      SapV2Client._instance = createSapClient({
        baseUrl: sapConfig.v2BaseUrl,
        username: secrets.V2Credentials.username,
        password: secrets.V2Credentials.password,
        apiKey: secrets.V2ApiKey,
      });
    }
    return SapV2Client._instance;
  }

  /** Reset — only used in tests. */
  static _reset(): void {
    SapV2Client._instance = null;
  }
}

export class SapEccClient {
  private static _instance: AxiosInstance | null = null;

  static async getInstance(): Promise<AxiosInstance> {
    if (!SapEccClient._instance) {
      const [secrets, sapConfig] = await Promise.all([getSecrets(), getSapConfig()]);
      SapEccClient._instance = createSapClient({
        baseUrl: sapConfig.eccBaseUrl,
        username: secrets.eccCredentials.username,
        password: secrets.eccCredentials.password,
      });
    }
    return SapEccClient._instance;
  }

  /** Reset — only used in tests. */
  static _reset(): void {
    SapEccClient._instance = null;
  }
}

/** Reset all clients — only used in tests. */
export function _resetClients(): void {
  SapV2Client._reset();
  SapEccClient._reset();
}
