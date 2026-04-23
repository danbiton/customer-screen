'use strict';

const { handler } = require('../src/handler');

function makeEvent(queryParams = {}, headers = {}) {
  return {
    queryStringParameters: queryParams,
    headers: { host: 'localhost', ...headers },
    requestContext: { http: { method: 'GET', path: '/api/sap-shortcut' } },
  };
}

const VALID = { tcode: 'VA02', system: 'S4H_1' };

describe('API key auth', () => {
  const OLD_ENV = process.env;

  beforeEach(() => { process.env = { ...OLD_ENV }; });
  afterEach(() => { process.env = OLD_ENV; });

  test('returns 401 when API_KEY is set and header is missing', async () => {
    process.env.API_KEY = 'secret123';
    const res = await handler(makeEvent(VALID));
    expect(res.statusCode).toBe(401);
  });

  test('returns 401 when API_KEY is set and header is wrong', async () => {
    process.env.API_KEY = 'secret123';
    const res = await handler(makeEvent(VALID, { 'x-api-key': 'wrong' }));
    expect(res.statusCode).toBe(401);
  });

  test('returns 200 when API_KEY is set and header matches', async () => {
    process.env.API_KEY = 'secret123';
    const res = await handler(makeEvent(VALID, { 'x-api-key': 'secret123' }));
    expect(res.statusCode).toBe(200);
  });

  test('skips auth check when API_KEY env var is not set', async () => {
    delete process.env.API_KEY;
    const res = await handler(makeEvent(VALID));
    expect(res.statusCode).toBe(200);
  });
});

describe('Lambda handler', () => {
  test('returns 400 when tcode is missing', async () => {
    const res = await handler(makeEvent({}));
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toContain('tcode');
  });

  test('returns 400 for invalid tcode', async () => {
    const res = await handler(makeEvent({ tcode: 'INVALID TCODE!', system: 'S4H_1' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 when system is missing', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02' }));
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toContain('system');
  });

  test('returns 400 for invalid system name', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', system: 'SYS NAME!' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for invalid param key', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', system: 'S4H_1', 'p_BAD KEY': '123' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for param value with semicolon', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', system: 'S4H_1', 'p_VBELN': '123;456' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 200 with correct headers for valid request', async () => {
    const res = await handler(
      makeEvent({ tcode: 'VA02', system: 'S4H_1', title: 'Test Order', 'p_VBAK-VBELN': '12345' }),
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Type']).toBe('application/octet-stream');
    expect(res.headers['Content-Disposition']).toMatch(/attachment; filename="VA02_\d+\.SAP"/);
    expect(res.isBase64Encoded).toBe(true);
  });

  test('decodes to valid .SAP content', async () => {
    const res = await handler(
      makeEvent({ tcode: 'VA02', system: 'S4H_1', title: 'Order', 'p_VBAK-VBELN': '99999', user: 'OMERG' }),
    );

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('[System]');
    expect(content).toContain('Name=S4H_1');
    expect(content).toContain('[User]');
    expect(content).toContain('Name=OMERG');
    expect(content).toContain('Command=*VA02 VBAK-VBELN=99999;');
    expect(content).toContain('Title=Order');
    expect(content).toContain('Type=Transaction');
  });

  test('uses system name from query param', async () => {
    const res = await handler(makeEvent({ tcode: 'SE38', system: 'PRD' }));
    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Name=PRD');
  });

  test('handles request with no p_ params gracefully', async () => {
    const res = await handler(makeEvent({ tcode: 'SE38', system: 'S4H_1' }));
    expect(res.statusCode).toBe(200);
    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Command=*SE38');
  });
});
