"use strict";

let cachedConfig = null;

async function getConfig() {
  if (cachedConfig) return cachedConfig;

  cachedConfig = {
    sapClient: process.env.SAP_CLIENT || "100",
    sapDefaultLang: process.env.SAP_DEFAULT_LANG || "HE",
    sapDefaultUser: process.env.SAP_DEFAULT_USER || "DEFAULT",
  };
  return cachedConfig;
}

function _resetCache() {
  cachedConfig = null;
}

module.exports = { getConfig, _resetCache };
