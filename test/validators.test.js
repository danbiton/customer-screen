'use strict';

const { validateTcode, validateSystemName, extractAndValidateParams, validateTitle } = require('../src/validators');

describe('validateTcode', () => {
  test('rejects missing tcode', () => {
    expect(validateTcode(null).valid).toBe(false);
    expect(validateTcode(undefined).valid).toBe(false);
    expect(validateTcode('').valid).toBe(false);
  });

  test('accepts valid tcodes', () => {
    expect(validateTcode('VA02').valid).toBe(true);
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
