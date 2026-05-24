import pino from 'pino';

const _pino = pino({ level: process.env.LOG_LEVEL ?? 'info' });

// Raw pino instance — used by pinoHttp in app.ts
export const pinoLogger = _pino;

// Adapter keeping the existing (message, meta?) call signature used across services/controllers
export const logger = {
  debug: (msg: string, meta?: object) => meta ? _pino.debug(meta, msg) : _pino.debug(msg),
  info:  (msg: string, meta?: object) => meta ? _pino.info(meta, msg)  : _pino.info(msg),
  warn:  (msg: string, meta?: object) => meta ? _pino.warn(meta, msg)  : _pino.warn(msg),
  error: (msg: string, meta?: object) => meta ? _pino.error(meta, msg) : _pino.error(msg),
};