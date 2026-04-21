# SAP Shortcut Service — Claude Context

## What This Project Does
Generates SAP Shortcut (`.SAP`) files on demand. A CRM Transaction Launcher redirects the user's browser to this service's API; the service returns a binary `.SAP` file that SAP Logon picks up and opens at the correct transaction/record.

Deployed as an AWS Lambda behind API Gateway HTTP API, with a custom domain, WAF rate limiting, and CloudWatch alarms.

## Tech Stack
- **Runtime:** Node.js 20, CommonJS (`'use strict'` + `require()`) — no TypeScript in `src/`
- **Infrastructure:** AWS CDK v2 (TypeScript) in `infra/`
- **Testing:** Jest with coverage
- **CI/CD:** GitHub Actions — push `develop` → dev, push `main` → qa, tag `v*` → prod

## Project Layout
```
src/
  handler.js          # Lambda entry point — orchestrates validation, env resolution, file build
  validators.js       # tcode regex, p_* param key/value validation, title sanitization
  shortcut-builder.js # Builds .SAP file content (INI format, Windows-1255 encoded for Hebrew)
  env-resolver.js     # Resolves SAP system name (PRD/ERT/ERQ/ERD) from request hostname
  local-server.js     # Local dev HTTP wrapper around the Lambda handler
infra/
  bin/app.ts          # CDK app entry — reads `stage` from --context
  lib/sap-shortcut-stack.ts  # All AWS resources: Lambda, API GW, WAF, ACM, Route53, CloudWatch
.github/workflows/deploy.yml # CI/CD pipeline
```

## Key Behaviours to Know
- **SAP system resolution:** Determined by the request `Host` header prefix (e.g. `ssapcrp01` → `PRD`). Falls back to `SAP_SYSTEM_NAME` env var, then `ERD`. See `src/env-resolver.js`.
- **File encoding:** `.SAP` files are Windows-1255 (Hebrew support). Falls back to UTF-8 with BOM. See `src/shortcut-builder.js`.
- **`p_*` params:** Query params prefixed with `p_` become SAP transaction parameters. Stripped of the `p_` prefix in the file.
- **Auth (v1):** Username comes from `user` query param or `SAP_DEFAULT_USER` env var. TODO in v2: extract from JWT.

## Commands
```bash
# Local dev
npm install
npm start                        # http://localhost:3000/api/sap-shortcut?tcode=VA02&p_VBAK-VBELN=12345

# Tests
npm test                         # Jest + coverage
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
| `SAP_SYSTEM_NAME` | `env-resolver.js` | `ERD` | Fallback when hostname doesn't match |
| `SAP_CLIENT` | `handler.js` | `100` | Overridable per request via `sap-client` param |
| `SAP_DEFAULT_LANG` | `handler.js` | `HE` | Overridable per request via `lang` param |
| `SAP_DEFAULT_USER` | `handler.js` | `UNKNOWN` | Overridable per request via `user` param |
| `CDK_DEFAULT_ACCOUNT` | `infra/bin/app.ts` | — | Set by AWS CLI/OIDC |
| `CDK_DEFAULT_REGION` | `infra/bin/app.ts` | `eu-west-1` | — |

Copy `.env.example` to `.env` for local development.

## Infrastructure Highlights
- **Stages:** `dev`, `qa`, `prod` — passed as CDK `--context stage=<value>`
- **Domains:** `{stage-}sap-shortcut.abra-it.com` (prod has no prefix), hosted zone `abra-it.com`
- **WAF:** Rate limit 300 req/5 min per IP + AWSManagedRulesCommonRuleSet
- **Secrets Manager:** SAP config stored at `sap-shortcut/{stage}/sap-config` (TODO: read at runtime in v2)
- **Alarms:** 5xx errors (>5 in 10 min), Lambda duration p95 (>3s), Lambda errors (>3 in 10 min) → SNS topic
- **CORS:** Whitelist `https://crm.abra-it.com`, `https://crm-qa.abra-it.com`
- **GitHub Secret required:** `AWS_DEPLOY_ROLE_ARN` (OIDC role, no static credentials)

## Active TODOs (v2)
- JWT/SSO auth — extract username + language from CRM session token
- Read SAP config from Secrets Manager at Lambda startup (currently only written by CDK)
- Integration tests against live CRM environment
- Return 401 for unauthenticated requests
