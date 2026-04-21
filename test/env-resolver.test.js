'use strict';

const { resolveEnv } = require('../src/env-resolver');

describe('resolveEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.SAP_SYSTEM_NAME;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('resolves PRD hosts', () => {
    expect(resolveEnv('ssapcrp01.abra-it.com')).toBe('PRD');
    expect(resolveEnv('ssapprd01.abra-it.com')).toBe('PRD');
  });

  test('resolves ERT hosts', () => {
    expect(resolveEnv('ssapcrt01.abra-it.com')).toBe('ERT');
    expect(resolveEnv('ssapert01.abra-it.com')).toBe('ERT');
  });

  test('resolves ERQ hosts', () => {
    expect(resolveEnv('gsapcrq01.abra-it.com')).toBe('ERQ');
    expect(resolveEnv('gsaperq01.abra-it.com')).toBe('ERQ');
  });

  test('falls back to SAP_SYSTEM_NAME env var', () => {
    process.env.SAP_SYSTEM_NAME = 'ERP';
    expect(resolveEnv('unknown.example.com')).toBe('ERP');
  });

  test('falls back to ERD when no match and no env var', () => {
    expect(resolveEnv('unknown.example.com')).toBe('ERD');
    expect(resolveEnv('')).toBe('ERD');
    expect(resolveEnv(null)).toBe('ERD');
  });

  test('strips port from hostname', () => {
    expect(resolveEnv('ssapcrp01.abra-it.com:443')).toBe('PRD');
  });

  test('is case-insensitive', () => {
    expect(resolveEnv('SSAPCRP01.abra-it.com')).toBe('PRD');
  });
});
