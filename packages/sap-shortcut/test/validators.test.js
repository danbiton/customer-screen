'use strict';

const { validateTcode, validateClient, validateSystemName, extractAndValidateParams, validateTitle } = require('../src/validators');

describe('validateTcode', () => {
  test('returns valid with null sanitized when tcode is absent', () => {
    expect(validateTcode(null)).toEqual({ valid: true, sanitized: null });
    expect(validateTcode(undefined)).toEqual({ valid: true, sanitized: null });
    expect(validateTcode('')).toEqual({ valid: true, sanitized: null });
  });

  test('accepts valid tcodes and uppercases them', () => {
    expect(validateTcode('VA02')).toEqual({ valid: true, sanitized: 'VA02' });
    expect(validateTcode('IW52').valid).toBe(true);
    expect(validateTcode('RECN').valid).toBe(true);
    expect(validateTcode('CAA3').valid).toBe(true);
    expect(validateTcode('/SAPAPO/RRP3').valid).toBe(true);
    expect(validateTcode('Z_CUSTOM_01').valid).toBe(true);
  });

  test('rejects invalid tcodes', () => {
    expect(validateTcode('VA 02').valid).toBe(false); // space
    expect(validateTcode('VA02;DROP').valid).toBe(false); // semicolon
    expect(validateTcode('A'.repeat(21)).valid).toBe(false); // too long
    expect(validateTcode('va02!').valid).toBe(false); // special char
  });
});

describe('validateClient', () => {
  test('rejects missing or empty client', () => {
    expect(validateClient(null).valid).toBe(false);
    expect(validateClient(undefined).valid).toBe(false);
    expect(validateClient('').valid).toBe(false);
    expect(validateClient('   ').valid).toBe(false);
    expect(validateClient(null).error).toContain('sap-client');
  });

  test('accepts a non-empty client and trims whitespace', () => {
    expect(validateClient('100')).toEqual({ valid: true, sanitized: '100' });
    expect(validateClient(' 200 ')).toEqual({ valid: true, sanitized: '200' });
    expect(validateClient('001')).toEqual({ valid: true, sanitized: '001' });
  });
});

describe('validateSystemName', () => {
  test('rejects missing system', () => {
    expect(validateSystemName(null).valid).toBe(false);
    expect(validateSystemName(undefined).valid).toBe(false);
    expect(validateSystemName('').valid).toBe(false);
    expect(validateSystemName('   ').valid).toBe(false);
    expect(validateSystemName(null).error).toContain('system');
  });

  test('accepts valid system names', () => {
    expect(validateSystemName('S4H_1').valid).toBe(true);
    expect(validateSystemName('PRD').valid).toBe(true);
    expect(validateSystemName('ERD').valid).toBe(true);
    expect(validateSystemName('DEV1').valid).toBe(true);
  });

  test('rejects invalid system names', () => {
    expect(validateSystemName('S4H-1').valid).toBe(false); // dash not allowed
    expect(validateSystemName('SYS NAME').valid).toBe(false); // space
    expect(validateSystemName('A'.repeat(51)).valid).toBe(false); // too long
    expect(validateSystemName('S4H!').valid).toBe(false); // special char
  });
});

describe('extractAndValidateParams', () => {
  test('extracts p_ prefixed params', () => {
    const query = {
      tcode: 'VA02',
      title: 'Test',
      'p_VBAK-VBELN': '12345',
      'p_VBAP-POSNR': '10',
    };
    const result = extractAndValidateParams(query);
    expect(result.valid).toBe(true);
    expect(result.params).toEqual([
      { key: 'VBAK-VBELN', value: '12345' },
      { key: 'VBAP-POSNR', value: '10' },
    ]);
  });

  test('ignores non p_ params', () => {
    const query = { tcode: 'VA02', title: 'Test', other: 'value' };
    const result = extractAndValidateParams(query);
    expect(result.valid).toBe(true);
    expect(result.params).toEqual([]);
  });

  test('rejects invalid key names', () => {
    const query = { 'p_INVALID KEY': 'value' };
    const result = extractAndValidateParams(query);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Invalid parameter key');
  });

  test('rejects values with forbidden characters', () => {
    expect(extractAndValidateParams({ 'p_KEY': 'val;ue' }).valid).toBe(false);
    expect(extractAndValidateParams({ 'p_KEY': 'val\nue' }).valid).toBe(false);
    expect(extractAndValidateParams({ 'p_KEY': 'val\rue' }).valid).toBe(false);
    expect(extractAndValidateParams({ 'p_KEY': 'val=ue' }).valid).toBe(false);
  });

  test('accepts clean values', () => {
    const result = extractAndValidateParams({ 'p_BUKRS': '0300', 'p_RECNNR': 'C-123456' });
    expect(result.valid).toBe(true);
    expect(result.params).toHaveLength(2);
  });
});

describe('validateTitle', () => {
  test('returns default for empty title', () => {
    expect(validateTitle('').sanitized).toBe('SAP Transaction');
    expect(validateTitle(null).sanitized).toBe('SAP Transaction');
    expect(validateTitle(undefined).sanitized).toBe('SAP Transaction');
  });

  test('passes through valid title', () => {
    expect(validateTitle('פתיחת הזמנה').sanitized).toBe('פתיחת הזמנה');
    expect(validateTitle('Order Display').sanitized).toBe('Order Display');
  });

  test('strips control characters', () => {
    expect(validateTitle('Test\x00Title').sanitized).toBe('TestTitle');
  });

  test('rejects overly long titles', () => {
    expect(validateTitle('A'.repeat(201)).valid).toBe(false);
  });
});
