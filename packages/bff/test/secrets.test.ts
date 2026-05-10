import { getSecrets, _resetSecrets } from '../src/config/secrets';

beforeEach(() => {
  _resetSecrets();
});

afterEach(() => {
  // Clean up env vars set during tests
  delete process.env.SAP_C4C_USERNAME;
  delete process.env.SAP_C4C_PASSWORD;
  delete process.env.SAP_C4C_API_KEY;
  delete process.env.SAP_ECC_USERNAME;
  delete process.env.SAP_ECC_PASSWORD;
  delete process.env.JWT_SIGNING_KEY;
  _resetSecrets();
});

describe('getSecrets (local dev path)', () => {
  it('returns secrets from env vars when SAP_C4C_USERNAME is set', async () => {
    process.env.SAP_C4C_USERNAME = 'localUser';
    process.env.SAP_C4C_PASSWORD = 'localPass';
    process.env.SAP_C4C_API_KEY = 'localKey';
    process.env.SAP_ECC_USERNAME = 'eccUser';
    process.env.SAP_ECC_PASSWORD = 'eccPass';
    process.env.JWT_SIGNING_KEY = 'jwtKey';

    const secrets = await getSecrets();

    expect(secrets.c4cCredentials.username).toBe('localUser');
    expect(secrets.c4cCredentials.password).toBe('localPass');
    expect(secrets.c4cApiKey).toBe('localKey');
    expect(secrets.eccCredentials.username).toBe('eccUser');
    expect(secrets.jwtSigningKey).toBe('jwtKey');
  });

  it('caches the result on subsequent calls', async () => {
    process.env.SAP_C4C_USERNAME = 'cachedUser';
    process.env.SAP_C4C_PASSWORD = 'cachedPass';

    const first = await getSecrets();
    const second = await getSecrets();

    expect(first).toBe(second); // same object reference
  });
});
