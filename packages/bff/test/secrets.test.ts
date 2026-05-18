import { getSecrets, _resetSecrets } from '../src/config/secrets';

beforeEach(() => {
  _resetSecrets();
});

afterEach(() => {
  // Clean up env vars set during tests
  delete process.env.SAP_V2_USERNAME;
  delete process.env.SAP_V2_PASSWORD;
  delete process.env.SAP_V2_API_KEY;
  delete process.env.SAP_V2_API_KEY;
  delete process.env.SAP_ECC_USERNAME;
  delete process.env.SAP_ECC_PASSWORD;
  delete process.env.JWT_SIGNING_KEY;
  _resetSecrets();
});

describe('getSecrets (local dev path)', () => {
  it('returns secrets from env vars when SAP_V2_USERNAME is set', async () => {
    process.env.SAP_V2_USERNAME = 'localUser';
    process.env.SAP_V2_PASSWORD = 'localPass';
    process.env.SAP_V2_API_KEY = 'localKey';
    process.env.SAP_V2_API_KEY = 'localKey';
    process.env.SAP_ECC_USERNAME = 'eccUser';
    process.env.SAP_ECC_PASSWORD = 'eccPass';
    process.env.JWT_SIGNING_KEY = 'jwtKey';

    const secrets = await getSecrets();

    expect(secrets.V2Credentials.username).toBe('localUser');
    expect(secrets.V2Credentials.password).toBe('localPass');
    expect(secrets.V2ApiKey).toBe('localKey');
    expect(secrets.eccCredentials.username).toBe('eccUser');
    expect(secrets.jwtSigningKey).toBe('jwtKey');
  });

  it('caches the result on subsequent calls', async () => {
    process.env.SAP_V2_USERNAME = 'cachedUser';
    process.env.SAP_V2_PASSWORD = 'cachedPass';

    const first = await getSecrets();
    const second = await getSecrets();

    expect(first).toBe(second); // same object reference
  });
});
