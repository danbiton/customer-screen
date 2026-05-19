const LOG_LEVEL = process.env.LOG_LEVEL ?? 'debug';

const levels: Record<string, number> = {
  debug: 0,
  info:  1,
  warn:  2,
  error: 3,
};

function log(level: string, message: string, meta?: object) {
  if (levels[level] < levels[LOG_LEVEL]) return;

  console.log(JSON.stringify({
    level,
    message,
    ...meta,
    timestamp: new Date().toISOString(),
  }));
}

export const logger = {
  debug: (message: string, meta?: object) => log('debug', message, meta),
  info:  (message: string, meta?: object) => log('info',  message, meta),
  warn:  (message: string, meta?: object) => log('warn',  message, meta),
  error: (message: string, meta?: object) => log('error', message, meta),
};