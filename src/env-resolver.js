'use strict';

/**
 * Mapping of CRM hostnames to SAP system names.
 * Used to determine which SAP environment to connect to.
 */
const ENV_MAP = {
  ssapcrp01: 'PRD',
  ssapprd01: 'PRD',
  ssapcrt01: 'ERT',
  ssapert01: 'ERT',
  gsapcrq01: 'ERQ',
  gsaperq01: 'ERQ',
};

const DEFAULT_ENV = 'ERD';

/**
 * Resolve SAP environment name from the request hostname.
 * Falls back to SAP_SYSTEM_NAME env var, then to DEFAULT_ENV.
 *
 * @param {string} host - Request hostname (e.g., "ssapcrp01.abra-it.com")
 * @returns {string} SAP system name (e.g., "PRD")
 */
function resolveEnv(host) {
  if (host) {
    const hostLower = host.toLowerCase().split(':')[0]; // strip port
    const match = Object.keys(ENV_MAP).find((prefix) => hostLower.startsWith(prefix));
    if (match) {
      return ENV_MAP[match];
    }
  }

  return process.env.SAP_SYSTEM_NAME || DEFAULT_ENV;
}

module.exports = { resolveEnv, ENV_MAP, DEFAULT_ENV };
