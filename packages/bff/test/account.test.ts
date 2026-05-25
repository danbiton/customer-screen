import request from 'supertest';
import { createApp } from '../src/app';
import { fetchAccount } from '../src/services/account.service';

jest.mock('../src/services/account.service');

const mockFetchAccount = fetchAccount as jest.MockedFunction<typeof fetchAccount>;
const app = createApp();

describe('GET /api/account/:id', () => {
  beforeEach(() => jest.resetAllMocks());

  it('returns 200 with account data on success', async () => {
    const account = { id: 'acc-1', displayId: '1000001', formattedName: 'ACME Corp', lifeCycleStatus: '2', lifeCycleStatusDescription: 'Active', extensions: { Z_ECCAccountCode: '10001' } };
    mockFetchAccount.mockResolvedValue(account);

    const res = await request(app).get('/api/account/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(account);
    expect(mockFetchAccount).toHaveBeenCalledWith('acc-1');
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockFetchAccount.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).get('/api/account/acc-1');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
    expect(res.body.error.message).toBeDefined();
  });
});
