import request from 'supertest';
import { createApp } from '../src/app';
import { fetchQuoteFollowUpActivities } from '../src/services/quotes.service';

jest.mock('../src/services/quotes.service');

const mockFetchQuoteFollowUpActivities = fetchQuoteFollowUpActivities as jest.MockedFunction<
  typeof fetchQuoteFollowUpActivities
>;
const app = createApp();

describe('GET /api/quotes/:id', () => {
  beforeEach(() => jest.resetAllMocks());

  it('returns 200 with quotes array on success', async () => {
    const quotes = [
      { displayId: 'Q-001', documentDate: '2025-01-15', lifeCycleStatus: 'OPEN' },
      { displayId: 'Q-002', documentDate: '2025-02-10', lifeCycleStatus: 'OPEN' },
    ];
    mockFetchQuoteFollowUpActivities.mockResolvedValue(quotes as any);

    const res = await request(app).get('/api/quotes/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(quotes);
    expect(mockFetchQuoteFollowUpActivities).toHaveBeenCalledWith('acc-1');
  });

  it('returns 200 with empty array when no quotes', async () => {
    mockFetchQuoteFollowUpActivities.mockResolvedValue([]);

    const res = await request(app).get('/api/quotes/acc-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockFetchQuoteFollowUpActivities.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).get('/api/quotes/acc-1');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
    expect(res.body.error.message).toBeDefined();
  });
});
