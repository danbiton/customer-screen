"use strict";

// Load .env for local development (ignored in Lambda — dotenv is not installed there)
try { require('dotenv').config(); } catch (_) {}

/**
 * Local development server — wraps the Lambda handler in a simple HTTP server.
 * Usage: node src/local-server.js
 */

const http = require("http");
const url = require("url");
const { handler } = require("./handler");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);

  if (parsed.pathname !== "/api/sap-shortcut" || req.method !== "GET") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found. Use GET /api/sap-shortcut" }));
    return;
  }

  // Build a mock API Gateway v2 event
  const event = {
    queryStringParameters: parsed.query,
    headers: {
      host: req.headers.host || "localhost",
      'x-api-key': req.headers['x-api-key'] || '',
    },
    requestContext: { http: { method: "GET", path: parsed.pathname } },
  };

  const result = await handler(event);

  // Write response
  const headers = result.headers || {};
  res.writeHead(result.statusCode, headers);

  if (result.isBase64Encoded) {
    res.end(Buffer.from(result.body, "base64"));
  } else {
    res.end(result.body);
  }
});

server.listen(PORT, () => {
  console.log(`SAP Shortcut service running at http://localhost:${PORT}`);
});
