# Customer Screen — Claude Context

## What This Project Does

A **customer-screen mashup** embedded inside SAP Sales Cloud V2 Account screens.
Aggregates data from SAP Sales Cloud V2 (C4C) and SAP ECC, presented RTL/Hebrew.
Also hosts the **SAP Shortcut Service** (`.SAP` file generator) as a sibling package.

Deployed as two AWS stacks (SAP Shortcut + Customer Screen) via CDK, behind CloudFront,
with separate dev / staging / prod environments.

Technical design: `docs/Customer_Screen_Technical_Design.docx` (§24 Milestones).

---

## Monorepo Structure

```
customer-screen/  (this repo root)
├── packages/
│   ├── bff/            # Node 20 BFF — Express + serverless-express (TypeScript)
│   ├── web/            # Vue 3 SPA — Vite + TypeScript (RTL Hebrew)
│   ├── shared-types/   # Shared DTOs consumed by bff + web
│   └── sap-shortcut/   # SAP Shortcut (.SAP) file generator — existing service (CommonJS)
├── infra/              # AWS CDK v2 (TypeScript) — both stacks
├── .github/workflows/
│   ├── pr.yml          # PR: lint + typecheck + test + build + cdk synth
│   └── deploy.yml      # develop→dev, master→staging→prod (manual approval)
└── docs/
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| BFF runtime | Node 20, TypeScript, Express 4, @vendia/serverless-express |
| BFF logging | Pino (structured JSON), pino-http |
| BFF validation | Zod |
| BFF HTTP client | Axios + keep-alive HTTPS agent |
| BFF secrets | @aws-sdk/client-secrets-manager v3 (cached per cold start) |
| BFF cache | lru-cache |
| SPA | Vue 3 + Vite + JavaScript, RTL Hebrew (he-IL) |
| SPA UI | Vuetify 3 |
| SPA state | Pinia |
| SPA routing | Vue Router |
| Infrastructure | AWS CDK v2 (TypeScript) |
| CI/CD | GitHub Actions → AWS via OIDC |
| Testing | Jest + ts-jest + supertest (bff), Jest (sap-shortcut) |
| Package manager | npm v10 workspaces |

---

## Commands

```bash
# Install everything
npm install

# Run all tests
npm test

# Run all linters
npm run lint

# Run all type-checks
npm run typecheck

# Local BFF dev (http://localhost:3001)
npm run dev --workspace=packages/bff

# Local SPA dev (http://localhost:3000, proxies /api → :3001)
npm run dev --workspace=packages/web

# Build all packages
npm run build

# SAP Shortcut local dev (http://localhost:3000)
npm run start --workspace=packages/sap-shortcut
```

```bash
# Infrastructure (from infra/)
cd infra && npm install
npx cdk synth --context stage=dev
npx cdk deploy --context stage=dev          # deploys BOTH stacks
npx cdk deploy SapShortcutStack-dev --context stage=dev      # single stack
npx cdk deploy CustomerScreenStack-dev --context stage=dev   # single stack
npx cdk diff --context stage=dev
```

---

## Environment Variables

### packages/bff

| Variable | Default | Notes |
|----------|---------|-------|
| `PORT` | `3001` | Local BFF port |
| `STAGE` | `local` | Set to `dev`/`staging`/`prod` in Lambda env |
| `LOG_LEVEL` | `info` | `debug` in dev Lambda |
| `BFF_API_KEY` | — | API key guard. In Lambda, injected by CDK from context. In local, omit to bypass guard. |
| `SAP_V2_USERNAME` | — | Local dev shortcut — skips Secrets Manager when set |
| `SAP_V2_PASSWORD` | — | Local dev shortcut |
| `SAP_V2_API_KEY` | — | Local dev shortcut |
| `SAP_ECC_USERNAME` | — | Local dev shortcut |
| `SAP_ECC_PASSWORD` | — | Local dev shortcut |
| `JWT_SIGNING_KEY` | — | Local dev shortcut |
| `SAP_V2_BASE_URL` | — | Local dev shortcut — skips SSM when set |
| `MAIL_FROM` | — | Local dev shortcut — skips SSM when set |
| `FIXED_RECIPIENTS` | — | Local dev shortcut — JSON array string, e.g. `["a@b.com"]` |

### packages/sap-shortcut

| Variable | Default | Notes |
|----------|---------|-------|
| `PORT` | `3000` | Local dev only |
| `SAP_CLIENT` | `100` | Overridable via `sap-client` query param |
| `SAP_DEFAULT_LANG` | `HE` | Overridable via `lang` query param |
| `SAP_DEFAULT_USER` | `DEFAULT` | Overridable via `user` query param |
| `CDK_DEFAULT_ACCOUNT` | — | Set by AWS CLI/OIDC |
| `CDK_DEFAULT_REGION` | `eu-north-1` | Both stacks default to this region |

---

## Secrets (AWS Secrets Manager)

Created by CDK on first deploy with placeholder values. **Populate manually per environment — values persist across deploys and are never overwritten by CDK.**

| Secret name | Contents | Rotation |
|-------------|----------|---------|
| `customer-screen/sap-v2/technical-user` | `{username, password}` | Manual, every 90 days |
| `customer-screen/sap-v2/api-key` | API key string | Manual |
| `customer-screen/sap-ecc/credentials` | `{username, password}` | Manual |
| `customer-screen/jwt-signing-key` | Auto-generated HMAC key | CDK auto-generates |

```powershell
# Set after first deploy (use --overwrite if updating an existing value):
aws secretsmanager put-secret-value --region eu-north-1 `
  --secret-id "customer-screen/sap-v2/technical-user" `
  --secret-string '{"username":"CustScreen_Scope","password":"YOUR_PASSWORD"}'

aws secretsmanager put-secret-value --region eu-north-1 `
  --secret-id "customer-screen/sap-v2/api-key" `
  --secret-string "YOUR_API_KEY"
```

---

## SSM Parameters

**Not managed by CDK** — set once per environment via CLI, persist across all deploys.

| Parameter | Purpose |
|-----------|---------|
| `/customer-screen/<stage>/sap/v2-base-url` | SAP Sales Cloud V2 OData base URL (required — Lambda throws on cold start if missing) |
| `/customer-screen/<stage>/sap/ecc-base-url` | SAP ECC base URL (TBD — O-2) |
| `/customer-screen/<stage>/email/from-address` | Verified SES sender address (O-4) |
| `/customer-screen/<stage>/email/fixed-recipients` | JSON array of fixed SES recipients (O-3) |

```powershell
# Set for dev (repeat with stage=staging/prod as needed):
aws ssm put-parameter --region eu-north-1 `
  --name "/customer-screen/dev/sap/v2-base-url" `
  --value "https://my1002674.de1.test.crm.cloud.sap/sap/c4c/api/v1" `
  --type String

aws ssm put-parameter --region eu-north-1 `
  --name "/customer-screen/dev/email/fixed-recipients" `
  --value '["someone@example.com"]' `
  --type String
```

---

## Infrastructure

Two CDK stacks in one app (`infra/`):

1. **SapShortcutStack-`<stage>`** — existing Lambda + HTTP API (eu-north-1)
2. **CustomerScreenStack-`<stage>`** — BFF Lambda + CloudFront + S3 SPA + Secrets + SSM + IAM + CloudWatch alarms (eu-north-1)

CDK context keys:

| Key | Example | Notes |
|-----|---------|-------|
| `stage` | `dev` / `staging` / `prod` | Required |
| `bffApiKey` | `abc123` | API key injected as Lambda env var `BFF_API_KEY`. Sourced from GitHub secret `BFF_API_KEY` in CI. |
| `allowedOrigins` | `["https://myapp.example.com"]` | CORS |
| `alarmEmail` | `oncall@example.com` | SNS subscription (prod) |

---

## CI/CD

| Trigger | Pipeline |
|---------|---------|
| PR → `develop` or `master` | `pr.yml`: lint → typecheck → test → build → cdk synth |
| Push to `develop` | `deploy.yml`: test → deploy dev → smoke test |
| Push to `master` | `deploy.yml`: test → deploy staging → smoke test → **manual approval** → deploy prod → smoke test |

GitHub Secrets required: `AWS_DEPLOY_ROLE_ARN` (OIDC, no static keys), `BFF_API_KEY` (per environment)
GitHub Environments required: `dev`, `staging`, `prod` (set required reviewer on `prod`)

---

## Milestones

| Milestone | Outcome | Status |
|-----------|---------|--------|
| M0 | Repo + CDK + CI/CD scaffold; dev env up | ✅ Done |
| M1 | Read endpoints + Account header + Contacts panel | Pending |
| M2 | All read panels (Recent Interactions, Quotes, Visits, Leads, Financial, Industries) | Pending |
| M3 | Write flows (phone, reminder, quote follow-up, bulk) | Pending |
| M4 | Email distribution + CTI hook + observability/alarms | Pending |
| M5 | UAT, performance tuning, security review | Pending |
| M6 | Prod cutover | Pending |

---

## Frontend Conventions (`packages/web`)

### i18n
- All user-facing strings must be translated via vue-i18n — English (`en`) and Hebrew (`he`).
- Never hardcode display strings in templates or component logic.

### Comments & Documentation
- Keep comments short and simple. Only comment non-obvious behavior; skip self-explanatory code.

### Dependencies
- Prefer popular npm libraries over complex local implementations.
- Use VueUse composables when one exists before writing a custom composable.

### Component Syntax
- Always use `<script setup lang="js">` (JavaScript). Never use Options API.
- Use Composition API throughout.
- Prefer `ref()` over `reactive()` for primitives.

### Naming
| Thing | Convention | Example |
|-------|-----------|---------|
| Component files | PascalCase | `UserProfile.vue` |
| Composable files | camelCase, `use` prefix | `useAuth.ts` |
| Store files | camelCase, `Store` suffix | `userStore.ts` |
| Template tags | kebab-case | `<user-profile />` |

### Size
- Keep components under 200 lines. Extract logic into composables when approaching that limit.

---

## Open Questions (from Technical Design §23)

| ID | Topic | Owner |
|----|-------|-------|
| O-1 | SAP-issued signed mashup token availability | SAP team |
| O-2 | ECC API endpoints (blank in scope) | ECC team |
| O-3 | Fixed email recipient list | Business (Michal) |
| O-4 | SES production access (sandbox exit) | Cloud ops |
| O-5 | Idempotency DynamoDB dedupe path | Business + QA |
