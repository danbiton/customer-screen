# SAP Shortcut Service

Node.js service that generates SAP Shortcut (.SAP) files for seamless navigation into SAP transactions.
Deployed as an AWS Lambda behind API Gateway HTTP API.

## How It Works

1. Caller sends user to: `/api/sap-shortcut?tcode=VA02&system=PRD&p_VBAK-VBELN=12345`
2. Service validates the request (API key + input params) and generates a `.SAP` file
3. Browser downloads the file, which auto-opens SAP Logon at the correct transaction and record

## API

```
GET /api/sap-shortcut?tcode={TCODE}&system={SYSTEM}&title={TITLE}&p_{KEY}={VALUE}...
```

| Parameter | Required | Description |
|-----------|----------|-------------|
| `tcode` | Yes | SAP transaction code (e.g., `VA02`, `IW52`, `RECN`) |
| `system` | Yes | SAP system name (e.g., `PRD`, `ERD`) |
| `title` | No | Window title in SAP (default: "SAP Transaction") |
| `p_*` | No | Transaction parameters — prefix with `p_` (e.g., `p_VBAK-VBELN=12345`) |
| `user` | No | SAP username (default from env) |
| `lang` | No | Language code (default: `HE`) |
| `sap-client` | No | SAP client number (default from env: `100`) |

### Authentication

All requests must include the `X-Api-Key` header:
```
X-Api-Key: <your-secret-key>
```

The key is set as the `API_KEY` environment variable on the Lambda. If `API_KEY` is not set (e.g. local dev), auth is skipped.

### Example Requests

```
# Order (VA02)
/api/sap-shortcut?tcode=VA02&system=PRD&title=Order&p_VBAK-VBELN=12345

# Notification (IW52)
/api/sap-shortcut?tcode=IW52&system=PRD&p_RIWO00-QMNUM=99999

# Contract (RECN)
/api/sap-shortcut?tcode=RECN&system=PRD&p_RECN_CONTRACT_X-BUKRS=0300&p_RECN_CONTRACT_X-RECNNR=123
```

## Project Structure

```
sap-shortcut-service/
├── src/
│   ├── handler.js           # Lambda handler — API key check, validation, file build
│   ├── validators.js         # Input validation (tcode, system, params, title)
│   ├── shortcut-builder.js   # .SAP file content builder (Windows-1255 encoded)
│   ├── config-loader.js      # SAP defaults from env vars
│   └── local-server.js       # Local dev server wrapper
├── test/                     # Jest unit tests
├── infra/                    # AWS CDK infrastructure
│   ├── bin/app.ts
│   └── lib/sap-shortcut-stack.ts
├── .github/workflows/
│   └── deploy.yml            # CI/CD pipeline
└── package.json
```

## Local Development

```bash
npm install
cp .env.example .env   # set SAP_CLIENT, SAP_DEFAULT_LANG, SAP_DEFAULT_USER (API_KEY optional)
npm start
# Visit: http://localhost:3000/api/sap-shortcut?tcode=VA02&system=PRD&p_VBAK-VBELN=12345
```

## Testing

```bash
npm test            # Run all tests with coverage
npm run test:watch  # Watch mode
```

## Deployment

### Prerequisites

- AWS CLI configured with appropriate credentials
- Node.js 20+
- CDK bootstrapped in the target account/region: `npx cdk bootstrap aws://ACCOUNT_ID/REGION`

### Deploy manually

```bash
cd infra
npm install
npx cdk deploy --context stage=dev    # or prod
```

### CI/CD Pipeline

| Trigger | Action |
|---------|--------|
| Push to `develop` | Deploy to **dev** |
| Push to `master` | Deploy to **prod** (requires manual approval in GitHub) |

### Required GitHub Setup

**Secret** (Settings → Secrets → Actions):
| Secret | Description |
|--------|-------------|
| `AWS_DEPLOY_ROLE_ARN` | IAM role ARN for OIDC-based deployment |

**Environments** (Settings → Environments):
- `dev` — no protection rules
- `prod` — add yourself as a required reviewer for the approval gate

### Setting the API Key after deploy

CDK does not write `API_KEY` (never commit secrets). Set it manually after each deploy:

```bash
aws lambda update-function-configuration \
  --function-name sap-shortcut-prod \
  --environment "Variables={STAGE=prod,SAP_CLIENT=100,SAP_DEFAULT_LANG=HE,SAP_DEFAULT_USER=bpinst,NODE_OPTIONS=--enable-source-maps,API_KEY=your-secret-key}" \
  --region eu-north-1
```

## AWS Architecture

```
Caller → API Gateway HTTP API → Lambda (Node 20)
```

- **Rate limiting:** API Gateway stage throttling (50 burst / 1 req/s)
- **Monitoring (prod only):** CloudWatch alarms for 5xx errors, latency p95, Lambda errors → SNS topic
- **Tracing (prod only):** AWS X-Ray
- **Logs:** 1 month retention (prod), 1 week (dev)

## Security

- API key authentication via `X-Api-Key` header
- Input validation: tcode regex, system regex, param key regex, forbidden characters in values
- Rate limiting via API Gateway throttling
- No PII in URLs — only business object IDs

## TODO (v2)

- [ ] JWT/SSO authentication — extract user and language from session token
- [ ] Return 401 for unauthenticated requests
- [ ] Integration tests
