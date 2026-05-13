# SAP Shortcut Service

Node.js service that generates SAP Shortcut (.SAP) files for seamless navigation into SAP transactions.
Deployed as an AWS Lambda behind API Gateway HTTP API.

## How It Works

1. Caller sends user to: `/api/sap-shortcut?tcode=VA02&system=PRD&p_VBAK-VBELN=12345`
2. Service validates the request (input params) and generates a `.SAP` file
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

### Example Requests

```
# Order (VA02)
/api/sap-shortcut?tcode=VA02&system=PRD&title=Order&p_VBAK-VBELN=12345

# Notification (IW52)
/api/sap-shortcut?tcode=IW52&system=PRD&p_RIWO00-QMNUM=99999

# Contract (RECN)
/api/sap-shortcut?tcode=RECN&system=PRD&p_RECN_CONTRACT_X-BUKRS=0300&p_RECN_CONTRACT_X-RECNNR=123
```

## Package Structure

```
packages/sap-shortcut/
├── src/
│   ├── handler.js           # Lambda handler — validation, file build
│   ├── validators.js        # Input validation (tcode, system, params, title)
│   ├── shortcut-builder.js  # .SAP file content builder (Windows-1255 encoded)
│   ├── config-loader.js     # SAP defaults from env vars
│   └── local-server.js      # Local dev server wrapper
└── test/                    # Jest unit tests
```

## Local Development

```bash
# From repo root
cp packages/sap-shortcut/.env.example packages/sap-shortcut/.env
# Set SAP_CLIENT, SAP_DEFAULT_LANG, SAP_DEFAULT_USER in .env

npm run start --workspace=packages/sap-shortcut
# Visit: http://localhost:3000/api/sap-shortcut?tcode=VA02&system=PRD&p_VBAK-VBELN=12345
```

## Testing

```bash
npm run test --workspace=packages/sap-shortcut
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

- Input validation: tcode regex, system regex, param key regex, forbidden characters in values
- Rate limiting via API Gateway throttling
- No PII in URLs — only business object IDs

## TODO (v2)

- [ ] JWT/SSO authentication — extract user and language from session token
- [ ] Integration tests
