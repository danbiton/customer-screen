# Customer Screen

A mashup embedded inside SAP Sales Cloud V2 (C4C) Account screens.
Aggregates data from SAP C4C and SAP ECC and presents it in a single RTL/Hebrew UI.

Also hosts the **SAP Shortcut Service** — a standalone Lambda that generates `.SAP` files for deep-linking into SAP transactions.

## Packages

| Package | Description |
|---------|-------------|
| [`packages/bff`](packages/bff) | Node 20 BFF — Express + Lambda (TypeScript) |
| [`packages/web`](packages/web) | Vue 3 SPA — Vite + Vuetify, RTL Hebrew |
| [`packages/shared-types`](packages/shared-types) | Shared DTOs used by both bff and web |
| [`packages/sap-shortcut`](packages/sap-shortcut) | SAP Shortcut `.SAP` file generator — see its own README |

Infrastructure lives in [`infra/`](infra) (AWS CDK v2, two stacks).

## Prerequisites

- Node.js 20+
- npm 10+
- AWS CLI (for infra / deploy)

## Getting Started

```bash
npm install

# BFF (http://localhost:3001)
npm run dev --workspace=packages/bff

# SPA (http://localhost:3000, proxies /api → :3001)
npm run dev --workspace=packages/web
```

Copy and fill in local credentials:

```bash
cp packages/bff/.env.example packages/bff/.env
```

## Common Commands

```bash
npm test          # all tests
npm run lint      # all linters
npm run typecheck # all type-checks
npm run build     # all packages
```

## Infrastructure

```bash
cd infra && npm install
npx cdk deploy --context stage=dev   # deploy both stacks to dev
npx cdk diff --context stage=dev
```

Stages: `dev`, `staging`, `prod`.

## CI/CD

| Trigger | Action |
|---------|--------|
| PR → `develop` / `master` | lint → typecheck → test → build → cdk synth |
| Push to `develop` | deploy → dev |
| Push to `master` | deploy → staging → **manual approval** → deploy → prod |

Requires `AWS_DEPLOY_ROLE_ARN` GitHub secret (OIDC — no static keys).

## Architecture

```
Browser (SAP mashup iframe)
    │
    ▼
CloudFront
    ├── /          → S3 (Vue 3 SPA)
    └── /api/*     → Lambda (BFF) → SAP C4C / SAP ECC
```
