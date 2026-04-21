'use strict';

const { handler } = require('../src/handler');

// Helper to create a mock API Gateway v2 event
function makeEvent(queryParams = {}, host = 'localhost') {
  return {
    queryStringParameters: queryParams,
    headers: { host },
    requestContext: { http: { method: 'GET', path: '/api/sap-shortcut' } },
  };
}

describe('Lambda handler', () => {
  test('returns 400 when tcode is missing', async () => {
    const res = await handler(makeEvent({}));
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toContain('tcode');
  });

  test('returns 400 for invalid tcode', async () => {
    const res = await handler(makeEvent({ tcode: 'INVALID TCODE!' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for invalid param key', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', 'p_BAD KEY': '123' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for param value with semicolon', async () => {
    const res = await handler(makeEvent({ tcode: 'VA02', 'p_VBELN': '123;456' }));
    expect(res.statusCode).toBe(400);
  });

  test('returns 200 with correct headers for valid request', async () => {
    const res = await handler(
      makeEvent({ tcode: 'VA02', title: 'Test Order', 'p_VBAK-VBELN': '12345' }),
    );

    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Type']).toBe('application/octet-stream');
    expect(res.headers['Content-Disposition']).toMatch(/attachment; filename="VA02_\d+\.SAP"/);
    expect(res.isBase64Encoded).toBe(true);
  });

  test('decodes to valid .SAP content', async () => {
    const res = await handler(
      makeEvent({ tcode: 'VA02', title: 'Order', 'p_VBAK-VBELN': '99999', user: 'OMERG' }),
    );

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('[System]');
    expect(content).toContain('Name=');
    expect(content).toContain('[User]');
    expect(content).toContain('Name=OMERG');
    expect(content).toContain('Command=*VA02 VBAK-VBELN=99999;');
    expect(content).toContain('Title=Order');
    expect(content).toContain('Type=Transaction');
  });

  test('resolves environment from hostname', async () => {
    const res = await handler(
      makeEvent({ tcode: 'SE38' }, 'ssapcrp01.abra-it.com'),
    );

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('Name=PRD');
  });

  test('falls back to ERD for unknown hostname', async () => {
    const res = await handler(
      makeEvent({ tcode: 'SE38' }, 'unknown.example.com'),
    );

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('Name=ERD');
  });

  test('handles request with no params gracefully', async () => {
    const res = await handler(makeEvent({ tcode: 'SE38' }));
    expect(res.statusCode).toBe(200);

    const content = Buffer.from(res.body, 'base64').toString('utf8').replace(/^\uFEFF/, '');
    expect(content).toContain('Command=*SE38');
  });
});
