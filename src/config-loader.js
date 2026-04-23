"use strict";

// Cached after first fetch — survives Lambda warm invocations.
let cachedConfig = null;

/**
 * Returns SAP runtime configuration.
 * When SECRET_NAME is set (Lambda), fetches from Secrets Manager and caches.
 * When SECRET_NAME is absent (local dev), falls back to env vars.
 *
 * @returns {Promise<{sapClient: string, sapDefaultLang: string, sapDefaultUser: string}>}
 */
async function getConfig() {
  if (cachedConfig) return cachedConfig;

  const secretName = process.env.SECRET_NAME;

  if (!secretName) {
    cachedConfig = {
      sapClient: process.env.SAP_CLIENT || "100",
      sapDefaultLang: process.env.SAP_DEFAULT_LANG || "HE",
      sapDefaultUser: process.env.SAP_DEFAULT_USER || "bpinst",
    };
    return cachedConfig;
  }

  const {
    SecretsManagerClient,
    GetSecretValueCommand,
  } = require("@aws-sdk/client-secrets-manager");
  const client = new SecretsManagerClient({});
  const response = await client.send(
    new GetSecretValueCommand({ SecretId: secretName }),
  );
  const secret = JSON.parse(response.SecretString);

  cachedConfig = {
    sapClient: secret.SAP_CLIENT || "100",
    sapDefaultLang: secret.SAP_DEFAULT_LANG || "HE",
    sapDefaultUser: secret.SAP_DEFAULT_USER || "bpinst",
  };

  return cachedConfig;
}

// Exposed for unit tests to reset the module-level cache between test cases.
function _resetCache() {
  cachedConfig = null;
}

module.exports = { getConfig, _resetCache };
