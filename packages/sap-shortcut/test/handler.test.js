'use strict';

const { handler } = require('../src/handler');

function makeEvent(queryParams = {}, headers = {}) {
  return {
    queryStringParameters: queryParams,
    headers: { host: 'localhost', ...headers },
    requestContext: { http: { method: 'GET', path: '/api/sap-shortcut' } },
  };
}

const VALID = { tcode: 'VA02', system: 'S4H_1', 'sap-client': '100' };

describe('Lambda handler', () => {
  test('returns 400 when sap-client is missing', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', system: 'S4H_1' }));
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toContain('sap-client');
  });

  test('returns 400 for invalid tcode', async () => {
    const res = await handler(makeEvent({ tcode: 'INVALID TCODE!', system: 'S4H_1', 'sap-client': '100' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 when system is missing', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', 'sap-client': '100' }));
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toContain('system');
  });

  test('returns 400 for invalid system name', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', system: 'SYS NAME!', 'sap-client': '100' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for invalid param key', async () => {
    const res = await handler(makeEvent({ ...VALID, 'p_BAD KEY': '123' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for param value with semicolon', async () => {
    const res = await handler(makeEvent({ ...VALID, 'p_VBELN': '123;456' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 200 with correct headers for valid request', async () => {
    const res = await handler(
      makeEvent({ ...VALID, title: 'Test Order', 'p_VBAK-VBELN': '12345' }),
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Type']).toBe('application/octet-stream');
    expect(res.headers['Content-Disposition']).toMatch(/attachment; filename="VA02_\d+\.SAP"/);
    expect(res.isBase64Encoded).toBe(true);
  });

  test('decodes to valid .SAP content', async () => {
    const res = await handler(
      makeEvent({ ...VALID, title: 'Order', 'p_VBAK-VBELN': '99999', user: 'OMERG' }),
    );

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('[System]');
    expect(content).toContain('Name=S4H_1');
    expect(content).toContain('Client=100');
    expect(content).toContain('[User]');
    expect(content).toContain('Name=OMERG');
    expect(content).toContain('Command=*VA02 VBAK-VBELN=99999;');
    expect(content).toContain('Title=Order');
    expect(content).toContain('Type=Transaction');
  });

  test('uses system name from query param', async () => {
    const res = await handler(makeEvent({ tcode: 'SE38', system: 'PRD', 'sap-client': '100' }));
    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Name=PRD');
  });

  test('handles request with no p_ params gracefully', async () => {
    const res = await handler(makeEvent(VALID));
    expect(res.statusCode).toBe(200);
    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Command=*VA02');
  });

  test('returns 200 with empty Command when no tcode (home screen)', async () => {
    const res = await handler(makeEvent({ system: 'S4H_1', 'sap-client': '100' }));
    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Disposition']).toMatch(/filename="SAP_HOME_\d+\.SAP"/);
    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^﻿/, '');
    expect(content).toContain('Command=\r\n');
    expect(content).toContain('Title=SAP Home');
  });
});
