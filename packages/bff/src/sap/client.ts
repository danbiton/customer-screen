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

// ── Module-scoped singletons (one per cold start) ─────────────────────────────

let _c4cClient: AxiosInstance | null = null;
let _eccClient: AxiosInstance | null = null;

export function getC4cClient(
  baseUrl: string,
  creds: { username: string; password: string },
  apiKey?: string,
): AxiosInstance {
  if (!_c4cClient) {
    _c4cClient = createSapClient({ baseUrl, username: creds.username, password: creds.password, apiKey });
  }
  return _c4cClient;
}

export function getEccClient(
  baseUrl: string,
  creds: { username: string; password: string },
): AxiosInstance {
  if (!_eccClient) {
    _eccClient = createSapClient({ baseUrl, username: creds.username, password: creds.password });
  }
  return _eccClient;
}

/** Reset singletons — only used in tests. */
export function _resetClients(): void {
  _c4cClient = null;
  _eccClient = null;
}
