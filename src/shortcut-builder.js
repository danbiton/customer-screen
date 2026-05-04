'use strict';

const iconv = require('iconv-lite');

/**
 * Build the SAP Shortcut (.SAP) file content.
 *
 * @param {object} opts
 * @param {string} opts.systemName  - SAP system name (PRD, ERT, etc.)
 * @param {string} opts.client      - SAP client number (e.g., "100")
 * @param {string} opts.username    - SAP username
 * @param {string} opts.language    - SAP language code (HE, EN, etc.)
 * @param {string} opts.tcode       - Transaction code (VA02, IW52, etc.)
 * @param {string} opts.title       - Window title
 * @param {Array<{key: string, value: string}>} opts.params - Transaction parameters
 * @returns {Buffer} File content encoded as Windows-1255 with BOM fallback to UTF-8
 */
function buildShortcutContent(opts) {
  const { systemName, client, username, language, tcode, title, params = [] } = opts;

  // Build Command string: *TCODE KEY1=VAL1;KEY2=VAL2; (empty when no tcode — opens home screen)
  const paramStr = params.map((p) => `${p.key}=${p.value};`).join('');
  const command = tcode ? `*${tcode.toUpperCase()}${paramStr ? ' ' + paramStr : ''}` : '';

  const content = [
    '[System]',
    `Name=${systemName}`,
    `Client=${client}`,
    '[User]',
    `Name=${username}`,
    `Language=${language}`,
    '[Function]',
    `Command=${command}`,
    `Title=${title}`,
    'Type=Transaction',
    '', // trailing newline
  ].join('\r\n');

  // Encode as Windows-1255 for Hebrew support in SAP Logon.
  // If encoding fails (unsupported chars), fall back to UTF-8 with BOM.
  try {
    if (iconv.encodingExists('windows-1255')) {
      return iconv.encode(content, 'windows-1255');
    }
  } catch {
    // fall through to UTF-8
  }

  // UTF-8 with BOM
  const bom = Buffer.from([0xef, 0xbb, 0xbf]);
  return Buffer.concat([bom, Buffer.from(content, 'utf8')]);
}

/**
 * Generate a filename for the .SAP download.
 * @param {string} tcode
 * @returns {string}
 */
function generateFilename(tcode) {
  const prefix = tcode ? tcode.toUpperCase() : 'SAP_HOME';
  return `${prefix}_${Date.now()}.SAP`;
}

module.exports = { buildShortcutContent, generateFilename };
