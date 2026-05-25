import request from 'supertest';
import { createApp } from '../src/app';
import { fetchOpenLeads } from '../src/services/leads.service';

jest.mock('../src/services/leads.service');

const mockFetchOpenLeads = fetchOpenLeads as jest.MockedFunction<typeof fetchOpenLeads>;
const app = createApp();

describe('GET /api/leads/:id', () => {
  beforeEach(() => jest.resetAllMocks());

  it('returns 200 with leads array on success', async () => {
    const leads = [
      { id: 'lead-1', name: 'New opportunity', owner: 'rep@company.com', status: '1' },
      { id: 'lead-2', name: 'Expansion deal', owner: 'rep@company.com', status: '1' },
    ];
    mockFetchOpenLeads.mockResolvedValue(leads as any);

    const res = await request(app).get('/api/leads/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(leads);
    expect(mockFetchOpenLeads).toHaveBeenCalledWith('acc-1');
  });

  it('returns 200 with empty array when no open leads', async () => {
    mockFetchOpenLeads.mockResolvedValue([]);

    const res = await request(app).get('/api/leads/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockFetchOpenLeads.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).get('/api/leads/acc-1');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
    expect(res.body.error.message).toBeDefined();
  });
});
