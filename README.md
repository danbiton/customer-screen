# SAP Shortcut Service

Node.js service that generates SAP Shortcut (.SAP) files for seamless CRM-to-SAP navigation.
Deployed as an AWS Lambda behind API Gateway, designed for integration with SAP CRM Sales & Service Cloud v2 Transaction Launchers.

## How It Works

1. CRM Transaction Launcher sends user to: `https://sap-shortcut.abra-it.com/api/sap-shortcut?tcode=VA02&p_VBAK-VBELN=12345`
2. Service generates a `.SAP` file with the transaction code and parameters
3. Browser downloads the file, which auto-opens SAP Logon at the correct transaction

## API

```
GET /api/sap-shortcut?tcode={TCODE}&title={TITLE}&p_{KEY}={VALUE}...
```

| Parameter | Required | Description |
|-----------|----------|-------------|
| `tcode` | Yes | SAP transaction code (e.g., `VA02`, `IW52`, `RECN`) |
| `title` | No | Window title in SAP (default: "SAP Transaction") |
| `p_*` | No | Transaction parameters — prefix with `p_` (e.g., `p_VBAK-VBELN=12345`) |
| `user` | No | SAP username (v1 only — will come from JWT in v2) |
| `lang` | No | Language code (default: `HE`) |
| `sap-client` | No | SAP client number (default from env: `100`) |

### Example URLs for CRM Configuration

```
# Order (VA02)
/api/sap-shortcut?tcode=VA02&title=פתיחת%20הזמנה&p_VBAK-VBELN={VBELN}

# Notification (IW52)
/api/sap-shortcut?tcode=IW52&title=הודעה&p_RIWO00-QMNUM={NOTIF_ID}

# Contract (RECN)
/api/sap-shortcut?tcode=RECN&title=חוזה&p_RECN_CONTRACT_X-BUKRS=0300&p_RECN_CONTRACT_X-RECNNR={CONTRACT_ID}

# Contract Account (CAA3)
/api/sap-shortcut?tcode=CAA3&title=חשבון%20חוזה&p_FKKVKP-VKONT={CONTRACT_ACCOUNT_ID}
```

## Project Structure

```
sap-shortcut-service/
├── src/
│   ├── handler.js           # Lambda handler (main entry point)
│   ├── validators.js         # Input validation (tcode, params, title)
│   ├── shortcut-builder.js   # .SAP file content builder
│   ├── env-resolver.js       # SAP environment resolution from hostname
│   └── local-server.js       # Local dev server wrapper
├── test/                     # Jest unit tests
├── infra/                    # AWS CDK infrastructure
│   ├── bin/app.ts
│   └── lib/sap-shortcut-stack.ts
├── .github/workflows/
│   └── deploy.yml            # CI/CD pipeline (dev → qa → prod)
└── package.json
```

## Local Development

```bash
npm install
npm start
# Visit: http://localhost:3000/api/sap-shortcut?tcode=VA02&p_VBAK-VBELN=12345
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
- CDK CLI: `npm install -g aws-cdk`

### Deploy to a stage

```bash
cd infra
npm install
npx cdk deploy --context stage=dev    # or qa, prod
```

### CI/CD Pipeline

- Push to `develop` → deploys to **dev**
- Push to `main` → deploys to **qa**
- Tag `v*` → deploys to **prod** (requires manual approval)

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `AWS_DEPLOY_ROLE_ARN` | IAM role ARN for OIDC-based deployment |

### Required GitHub Environments

Create `dev`, `qa`, and `prod` environments. Add a required reviewer to `prod` for approval gates.

## AWS Architecture

Lambda → API Gateway HTTP API → Custom Domain (ACM + Route53) → WAF (rate limiting + managed rules)

Monitoring: CloudWatch Logs + Metrics + SNS Alarms (5xx, latency p95, Lambda errors)

Secrets: AWS Secrets Manager for SAP configuration

## Security

- WAF rate limiting: 300 requests / 5 min per IP
- CORS whitelist for CRM domains only
- Input validation: tcode regex, param key regex, forbidden characters in values
- No PII in URLs — only business object IDs

## Environment Resolution

The service resolves the SAP system name from the request hostname:

| Hostname prefix | SAP System |
|----------------|------------|
| `ssapcrp01`, `ssapprd01` | PRD |
| `ssapcrt01`, `ssapert01` | ERT |
| `gsapcrq01`, `gsaperq01` | ERQ |
| (other) | ERD (or `SAP_SYSTEM_NAME` env var) |

## TODO (v2)

- [ ] JWT/SSO authentication — extract user and language from CRM session
- [ ] Return 401 for unauthenticated requests
- [ ] Read SAP config from Secrets Manager at runtime
- [ ] Add integration tests against actual CRM environment
