'use strict';

const { validateTcode, extractAndValidateParams, validateTitle } = require('./validators');
const { resolveEnv } = require('./env-resolver');
const { buildShortcutContent, generateFilename } = require('./shortcut-builder');
const { getConfig } = require('./config-loader');

/**
 * AWS Lambda handler for API Gateway HTTP API (v2 payload format).
 * Generates and returns an SAP Shortcut (.SAP) file.
 */
exports.handler = async (event) => {
  try {
    const query = event.queryStringParameters || {};
    const host = (event.headers && (event.headers.host || event.headers.Host)) || '';

    // --- Validate tcode ---
    const tcodeResult = validateTcode(query.tcode);
    if (!tcodeResult.valid) {
      return jsonResponse(400, { error: tcodeResult.error });
    }
    const tcode = query.tcode;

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
    const systemName = resolveEnv(host);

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
