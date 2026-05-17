/**
 * Secrets Manager loader.
 *
 * Loads all four secrets once per cold start and caches the result on module
 * scope. The Lambda execution role must have secretsmanager:GetSecretValue on
 * the four ARNs listed in Appendix C of the technical design.
 *
 * In local dev, set the env vars below in packages/bff/.env.local (gitignored).
 */
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

export interface SapCredentials {
  username: string;
  password: string;
}

export interface AppSecrets {
  V2Credentials: SapCredentials;
  V2ApiKey: string;
  eccCredentials: SapCredentials;
  jwtSigningKey: string;
}

let _secrets: AppSecrets | null = null;

const client = new SecretsManagerClient({});

async function fetchSecret(secretId: string): Promise<string> {
  const cmd = new GetSecretValueCommand({ SecretId: secretId });
  const result = await client.send(cmd);
  if (!result.SecretString) {
    throw new Error(`Secret ${secretId} has no SecretString`);
  }
  return result.SecretString;
}

/**
 * Returns the cached secrets object.
 * Performs a one-time load from Secrets Manager on first call.
 *
 * In local development, secrets can be faked via environment variables:
 *   SAP_V2_USERNAME, SAP_V2_PASSWORD, SAP_C4C_API_KEY,
 *   SAP_ECC_USERNAME, SAP_ECC_PASSWORD, JWT_SIGNING_KEY
 */
export async function getSecrets(): Promise<AppSecrets> {
 
  if (_secrets) return _secrets;

  // Local dev shortcut — avoids needing real Secrets Manager access
  if (process.env.SAP_V2_USERNAME) {
    _secrets = {
      V2Credentials: {
        username: process.env.SAP_V2_USERNAME ?? '',
        password: process.env.SAP_V2_PASSWORD ?? '',
      },
      V2ApiKey: process.env.SAP_C4C_API_KEY ?? '',
      eccCredentials: {
        username: process.env.SAP_ECC_USERNAME ?? '',
        password: process.env.SAP_ECC_PASSWORD ?? '',
      },
      jwtSigningKey: process.env.JWT_SIGNING_KEY ?? '',
    };
    return _secrets;
  }

  const [V2CredsRaw, V2ApiKey, eccCredsRaw, jwtSigningKey] = await Promise.all([
    fetchSecret('customer-screen/sap-v2/technical-user'),
    fetchSecret('customer-screen/sap-v2/api-key'),
    fetchSecret('customer-screen/sap-ecc/credentials'),
    fetchSecret('customer-screen/jwt-signing-key'),
  ]);

  _secrets = {
    V2Credentials: JSON.parse(V2CredsRaw) as SapCredentials,
    V2ApiKey: V2ApiKey,
    eccCredentials: JSON.parse(eccCredsRaw) as SapCredentials,
    jwtSigningKey,
  };

  return _secrets;
}

/** Reset cached secrets — only used in tests. */
export function _resetSecrets(): void {
  _secrets = null;
}
