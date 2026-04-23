'use strict';

const { getConfig, _resetCache } = require('../src/config-loader');

// Mock the AWS SDK — not installed in test env, and we don't want real AWS calls.
jest.mock('@aws-sdk/client-secrets-manager', () => {
  const send = jest.fn();
  return {
    SecretsManagerClient: jest.fn(() => ({ send })),
    GetSecretValueCommand: jest.fn((input) => input),
    __send: send, // expose so tests can configure the response
  };
});

const { __send: mockSend } = require('@aws-sdk/client-secrets-manager');

beforeEach(() => {
  _resetCache();
  mockSend.mockReset();
  delete process.env.SECRET_NAME;
  delete process.env.SAP_CLIENT;
  delete process.env.SAP_DEFAULT_LANG;
  delete process.env.SAP_DEFAULT_USER;
});

describe('getConfig — local fallback (no SECRET_NAME)', () => {
  test('returns defaults when no env vars set', async () => {
    const config = await getConfig();
    expect(config.sapClient).toBe('100');
    expect(config.sapDefaultLang).toBe('HE');
    expect(config.sapDefaultUser).toBe('UNKNOWN');
  });

  test('respects SAP_CLIENT / SAP_DEFAULT_LANG env vars', async () => {
    process.env.SAP_CLIENT = '200';
    process.env.SAP_DEFAULT_LANG = 'EN';
    process.env.SAP_DEFAULT_USER = 'TESTUSER';
    const config = await getConfig();
    expect(config.sapClient).toBe('200');
    expect(config.sapDefaultLang).toBe('EN');
    expect(config.sapDefaultUser).toBe('TESTUSER');
  });
});

describe('getConfig — Secrets Manager (SECRET_NAME set)', () => {
  beforeEach(() => {
    process.env.SECRET_NAME = 'sap-shortcut/dev/sap-config';
  });

  test('fetches and returns secret values', async () => {
    mockSend.mockResolvedValue({
      SecretString: JSON.stringify({
        SAP_CLIENT: '300',
        SAP_DEFAULT_LANG: 'DE',
        SAP_DEFAULT_USER: 'SAPUSER',
      }),
    });

    const config = await getConfig();
    expect(config.sapClient).toBe('300');
    expect(config.sapDefaultLang).toBe('DE');
    expect(config.sapDefaultUser).toBe('SAPUSER');
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  test('falls back to defaults for missing secret keys', async () => {
    mockSend.mockResolvedValue({ SecretString: JSON.stringify({}) });
    const config = await getConfig();
    expect(config.sapClient).toBe('100');
    expect(config.sapDefaultLang).toBe('HE');
    expect(config.sapDefaultUser).toBe('UNKNOWN');
  });

  test('caches result — only one Secrets Manager call across multiple invocations', async () => {
    mockSend.mockResolvedValue({
      SecretString: JSON.stringify({ SAP_CLIENT: '100', SAP_DEFAULT_LANG: 'HE', SAP_DEFAULT_USER: 'U' }),
    });

    await getConfig();
    await getConfig();
    await getConfig();

    expect(mockSend).toHaveBeenCalledTimes(1);
  });
});
