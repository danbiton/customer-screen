'use strict';

const { validateTcode, validateSystemName, extractAndValidateParams, validateTitle } = require('./validators');
const { buildShortcutContent, generateFilename } = require('./shortcut-builder');
const { getConfig, getApiKey } = require('./config-loader');

/**
 * AWS Lambda handler for API Gateway HTTP API (v2 payload format).
 * Generates and returns an SAP Shortcut (.SAP) file.
 */
exports.handler = async (event) => {
  try {
    const apiKey = await getApiKey();
    if (apiKey) {
      const provided = (event.headers || {})['x-api-key'];
      if (provided !== apiKey) {
        return jsonResponse(401, { error: 'Unauthorized' });
      }
    }

    const query = event.queryStringParameters || {};

    // --- Validate tcode ---
    const tcodeResult = validateTcode(query.tcode);
    if (!tcodeResult.valid) {
      return jsonResponse(400, { error: tcodeResult.error });
    }
    const tcode = query.tcode;

    // --- Validate system ---
    const systemResult = validateSystemName(query.system);
    if (!systemResult.valid) {
      return jsonResponse(400, { error: systemResult.error });
    }

    // --- Validate title ---
    const titleResult = validateTitle(query.title);
    if (!titleResult.valid) {
      return jsonResponse(400, { error: titleResult.error });
    }

    // --- Extract and validate p_* params ---
    const paramsResult = extractAndValidateParams(query);
    if (!paramsResult.valid) {
      return jsonResponse(400, { error: paramsResult.error });
    }

    // --- Resolve context ---
    // In v1 (no auth): username and language come from query params or defaults.
    // TODO: In v2, extract from JWT/session: req.user.username, req.user.language
    const config = await getConfig();
    const username = query.user || config.sapDefaultUser;
    const language = (query.lang || config.sapDefaultLang).toUpperCase();
    const client = query['sap-client'] || config.sapClient;
    const systemName = query.system.trim();

    // --- Build .SAP file ---
    const fileBuffer = buildShortcutContent({
      systemName,
      client,
      username,
      language,
      tcode,
      title: titleResult.sanitized,
      params: paramsResult.params,
    });

    const filename = generateFilename(tcode);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
      isBase64Encoded: true,
      body: fileBuffer.toString('base64'),
    };
  } catch (err) {
    console.error('Unhandled error:', err);
    return jsonResponse(500, { error: 'Internal server error' });
  }
};

/**
 * Helper: build a JSON response for API Gateway.
 */
function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}
