'use strict';

const { validateTcode, validateClient, validateSystemName, extractAndValidateParams, validateTitle } = require('./validators');
const { buildShortcutContent, generateFilename } = require('./shortcut-builder');
const { getConfig } = require('./config-loader');

/**
 * AWS Lambda handler for API Gateway HTTP API (v2 payload format).
 * Generates and returns an SAP Shortcut (.SAP) file.
 */
exports.handler = async (event) => {
  try {
    const query = event.queryStringParameters || {};

    // --- Validate client (mandatory) ---
    const clientResult = validateClient(query['sap-client']);
    if (!clientResult.valid) {
      return jsonResponse(400, { error: clientResult.error });
    }

    // --- Validate system ---
    const systemResult = validateSystemName(query.system);
    if (!systemResult.valid) {
      return jsonResponse(400, { error: systemResult.error });
    }

    // --- Validate tcode (optional — absent means open home screen) ---
    const tcodeResult = validateTcode(query.tcode);
    if (!tcodeResult.valid) {
      return jsonResponse(400, { error: tcodeResult.error });
    }
    const tcode = tcodeResult.sanitized; // null when not provided

    // --- Validate title ---
    const defaultTitle = tcode ? 'SAP Transaction' : 'SAP Home';
    const titleResult = validateTitle(query.title, defaultTitle);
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
    const client = clientResult.sanitized;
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
