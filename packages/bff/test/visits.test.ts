import request from 'supertest';
import { createApp } from '../src/app';
import { fetchFieldRepVisits } from '../src/services/visits.service';

jest.mock('../src/services/visits.service');

const mockFetchFieldRepVisits = fetchFieldRepVisits as jest.MockedFunction<
  typeof fetchFieldRepVisits
>;
const app = createApp();

describe('GET /api/visits/:id', () => {
  beforeEach(() => jest.resetAllMocks());

  it('returns 200 with visits array on success', async () => {
    const visits = [
      { date: '2025-04-01T10:00:00Z', status: 'COMPLETED', salesRep: 'rep@company.com' },
      { date: '2025-05-10T14:00:00Z', status: 'PLANNED', salesRep: 'rep@company.com' },
    ];
    mockFetchFieldRepVisits.mockResolvedValue(visits as any);

    const res = await request(app).get('/api/visits/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(visits);
    expect(mockFetchFieldRepVisits).toHaveBeenCalledWith('acc-1');
  });

  it('returns 200 with empty array when no visits', async () => {
    mockFetchFieldRepVisits.mockResolvedValue([]);

    const res = await request(app).get('/api/visits/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockFetchFieldRepVisits.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).get('/api/visits/acc-1');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
    expect(res.body.error.message).toBeDefined();
  });
});
