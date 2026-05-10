'use strict';

const { getConfig, _resetCache } = require('../src/config-loader');

beforeEach(() => {
  _resetCache();
  delete process.env.SAP_CLIENT;
  delete process.env.SAP_DEFAULT_LANG;
  delete process.env.SAP_DEFAULT_USER;
});

describe('getConfig', () => {
  test('returns defaults when no env vars set', async () => {
    const config = await getConfig();
    expect(config.sapClient).toBe('100');
    expect(config.sapDefaultLang).toBe('HE');
    expect(config.sapDefaultUser).toBe('DEFAULT');
  });

  test('respects SAP_CLIENT / SAP_DEFAULT_LANG / SAP_DEFAULT_USER env vars', async () => {
    process.env.SAP_CLIENT = '200';
    process.env.SAP_DEFAULT_LANG = 'EN';
    process.env.SAP_DEFAULT_USER = 'TESTUSER';
    const config = await getConfig();
    expect(config.sapClient).toBe('200');
    expect(config.sapDefaultLang).toBe('EN');
    expect(config.sapDefaultUser).toBe('TESTUSER');
  });

  test('caches result across multiple calls', async () => {
    const c1 = await getConfig();
    const c2 = await getConfig();
    expect(c1).toBe(c2);
  });
});
