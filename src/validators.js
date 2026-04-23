'use strict';

const TCODE_RGX = /^[A-Z0-9_/]{1,20}$/i;
const KEY_RGX = /^[A-Z0-9_\-]{1,40}$/i;
const BAD_VALUE_CHARS = /[\n\r;=]/;
const SYSTEM_RGX = /^[A-Z0-9_]{1,50}$/i;

/**
 * Validate SAP transaction code.
 * @param {string} tcode
 * @returns {{ valid: boolean, error?: string }}
 */
function validateTcode(tcode) {
  if (!tcode) {
    return { valid: false, error: 'Missing required parameter: tcode' };
  }
  if (!TCODE_RGX.test(tcode)) {
    return { valid: false, error: `Invalid tcode format: ${tcode}. Must match ${TCODE_RGX}` };
  }
  return { valid: true };
}

/**
 * Extract and validate p_* parameters from query string.
 * @param {Record<string, string>} query - Full query object
 * @returns {{ valid: boolean, params?: Array<{key: string, value: string}>, error?: string }}
 */
function extractAndValidateParams(query) {
  const params = [];

  for (const [k, v] of Object.entries(query)) {
    if (!k.startsWith('p_')) continue;

    const key = k.slice(2);

    if (!KEY_RGX.test(key)) {
      return { valid: false, error: `Invalid parameter key: ${key}. Must match ${KEY_RGX}` };
    }

    const value = String(v);
    if (BAD_VALUE_CHARS.test(value)) {
      return {
        valid: false,
        error: `Invalid value for parameter ${key}: contains forbidden characters (newline, semicolon, or equals)`,
      };
    }

    params.push({ key, value });
  }

  return { valid: true, params };
}

/**
 * Validate SAP system name (required query param).
 * @param {string} system
 * @returns {{ valid: boolean, error?: string }}
 */
function validateSystemName(system) {
  if (!system || !system.trim()) {
    return { valid: false, error: 'Missing required parameter: system' };
  }
  if (!SYSTEM_RGX.test(system.trim())) {
    return { valid: false, error: `Invalid system name: ${system}. Must match ${SYSTEM_RGX}` };
  }
  return { valid: true };
}

/**
 * Validate title (optional, but sanitize if present).
 * @param {string} title
 * @returns {{ valid: boolean, sanitized: string, error?: string }}
 */
function validateTitle(title) {
  if (!title) {
    return { valid: true, sanitized: 'SAP Transaction' };
  }
  // Remove control characters but allow Unicode (Hebrew, etc.)
  const sanitized = title.replace(/[\x00-\x1f\x7f]/g, '');
  if (sanitized.length > 200) {
    return { valid: false, error: 'Title exceeds maximum length of 200 characters' };
  }
  return { valid: true, sanitized };
}

module.exports = {
  validateTcode,
  validateSystemName,
  extractAndValidateParams,
  validateTitle,
  TCODE_RGX,
  SYSTEM_RGX,
  KEY_RGX,
  BAD_VALUE_CHARS,
};
