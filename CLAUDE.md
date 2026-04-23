# SAP Shortcut Service — Claude Context

## What This Project Does
Generates SAP Shortcut (`.SAP`) files on demand. A caller redirects the user's browser to this service's API; the service returns a binary `.SAP` file that SAP Logon picks up and opens at the correct transaction/record.

Deployed as an AWS Lambda behind API Gateway HTTP API, with CloudWatch alarms (prod only) and API key authentication.

## Tech Stack
- **Runtime:** Node.js 20, CommonJS (`'use strict'` + `require()`) — no TypeScript in `src/`
- **Infrastructure:** AWS CDK v2 (TypeScript) in `infra/`
- **Testing:** Jest with coverage
- **CI/CD:** GitHub Actions — push `develop` → dev, push `master` → prod (manual approval gate)

## Project Layout
```
src/
  handler.js          # Lambda entry point — validates input, checks API key, builds file
  validators.js       # tcode regex, p_* param key/value validation, title sanitization
  shortcut-builder.js # Builds .SAP file content (INI format, Windows-1255 encoded for Hebrew)
  config-loader.js    # Reads SAP defaults from env vars, caches result
  local-server.js     # Local dev HTTP wrapper around the Lambda handler
infra/
  bin/app.ts          # CDK app entry — reads `stage` from --context
  lib/sap-shortcut-stack.ts  # All AWS resources: Lambda, API GW, CloudWatch (prod only)
.github/workflows/deploy.yml # CI/CD pipeline
```

## Key Behaviours to Know
- **Auth:** `X-Api-Key` header checked against `API_KEY` Lambda env var. If `API_KEY` is not set the check is skipped (useful for local dev). Set the key manually on the Lambda after deploy — never commit it.
- **SAP system:** Required `system` query param (e.g. `?system=PRD`). No hostname-based resolution currently.
- **File encoding:** `.SAP` files are Windows-1255 (Hebrew support). Falls back to UTF-8 with BOM. See `src/shortcut-builder.js`.
- **`p_*` params:** Query params prefixed with `p_` become SAP transaction parameters. Stripped of the `p_` prefix in the file.
- **SAP user (v1):** Username comes from `user` query param or `SAP_DEFAULT_USER` env var.

## Commands
```bash
# Local dev
npm install
npm start   # http://localhost:3000/api/sap-shortcut?tcode=VA02&system=PRD&p_VBAK-VBELN=12345

# Tests
npm test
npm run test:watch

# Lint
npm run lint

# Infrastructure (from infra/)
cd infra && npm install
npx cdk synth --context stage=dev
npx cdk deploy --context stage=dev
npx cdk diff --context stage=dev
```

## Environment Variables
| Variable | Used In | Default | Notes |
|----------|---------|---------|-------|
| `PORT` | `local-server.js` | `3000` | Local dev only |
| `SAP_CLIENT` | `config-loader.js` | `100` | Overridable per request via `sap-client` param |
| `SAP_DEFAULT_LANG` | `config-loader.js` | `HE` | Overridable per request via `lang` param |
| `SAP_DEFAULT_USER` | `config-loader.js` | `bpinst` | Overridable per request via `user` param |
| `API_KEY` | `handler.js` | — | If set, all requests must include `X-Api-Key` header. Set manually on Lambda after deploy. |
| `CDK_DEFAULT_ACCOUNT` | `infra/bin/app.ts` | — | Set by AWS CLI/OIDC |
| `CDK_DEFAULT_REGION` | `infra/bin/app.ts` | `eu-west-1` | — |

Copy `.env.example` to `.env` for local development.

## Infrastructure Highlights
- **Stages:** `dev`, `prod` — passed as CDK `--context stage=<value>`
- **Rate limiting:** API Gateway stage throttling (50 burst, 1 req/s) — no WAF (incompatible with HTTP API v2)
- **Alarms:** 5xx errors, Lambda duration p95, Lambda errors → SNS topic (prod only)
- **X-Ray tracing:** prod only
- **Log retention:** 1 month (prod), 1 week (dev)
- **CORS:** `['*']` by default, overridable via `--context allowedOrigins=...` at deploy time
- **GitHub Secret required:** `AWS_DEPLOY_ROLE_ARN` (OIDC role, no static credentials)

## Active TODOs (v2)
- JWT/SSO auth — extract username + language from session token
- Integration tests
- Return 401 for unauthenticated requests
