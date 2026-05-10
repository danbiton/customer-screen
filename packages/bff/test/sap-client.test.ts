import { createSapClient, _resetClients } from '../src/sap/client';

afterEach(() => {
  _resetClients();
});

describe('createSapClient', () => {
  it('creates an axios instance with the correct base URL', () => {
    const client = createSapClient({
      baseUrl: 'https://sap.example.com',
      username: 'user',
      password: 'pass',
    });
    expect((client.defaults.baseURL as string)).toBe('https://sap.example.com');
  });

  it('sets Authorization header from username/password', () => {
    const client = createSapClient({
      baseUrl: 'https://sap.example.com',
      username: 'testuser',
      password: 'testpass',
    });
    expect(client.defaults.auth).toEqual({ username: 'testuser', password: 'testpass' });
  });

  it('sets APIKey header when provided', () => {
    const client = createSapClient({
      baseUrl: 'https://sap.example.com',
      username: 'u',
      password: 'p',
      apiKey: 'my-api-key',
    });
    expect((client.defaults.headers as Record<string, unknown>)['APIKey']).toBe('my-api-key');
  });

  it('does not set APIKey header when not provided', () => {
    const client = createSapClient({
      baseUrl: 'https://sap.example.com',
      username: 'u',
      password: 'p',
    });
    expect((client.defaults.headers as Record<string, unknown>)['APIKey']).toBeUndefined();
  });

  it('sets a 25s timeout', () => {
    const client = createSapClient({
      baseUrl: 'https://sap.example.com',
      username: 'u',
      password: 'p',
    });
    expect(client.defaults.timeout).toBe(25_000);
  });
});
