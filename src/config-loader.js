"use strict";

const { SSMClient, GetParameterCommand } = require('@aws-sdk/client-ssm');

let cachedConfig = null;
let cachedApiKey = undefined; // undefined = not yet fetched

async function getConfig() {
  if (cachedConfig) return cachedConfig;

  cachedConfig = {
    sapClient: process.env.SAP_CLIENT || "100",
    sapDefaultLang: process.env.SAP_DEFAULT_LANG || "HE",
    sapDefaultUser: process.env.SAP_DEFAULT_USER || "bpinst",
  };
  return cachedConfig;
}

async function getApiKey() {
  if (cachedApiKey !== undefined) return cachedApiKey;

  const paramName = process.env.SSM_API_KEY_PARAM;
  if (!paramName) {
    // Local dev: read from env var directly (no cache, so tests can mutate process.env freely)
    return process.env.API_KEY || null;
  }

  // Lambda in AWS: fetch from SSM once per cold start and cache
  const client = new SSMClient({});
  const result = await client.send(new GetParameterCommand({ Name: paramName, WithDecryption: true }));
  cachedApiKey = result.Parameter.Value;
  return cachedApiKey;
}

function _resetCache() {
  cachedConfig = null;
  cachedApiKey = undefined;
}

module.exports = { getConfig, getApiKey, _resetCache };
