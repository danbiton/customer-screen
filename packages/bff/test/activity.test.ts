import request from 'supertest';
import { createApp } from '../src/app';
import {
  postPhoneCall,
  postQuoteFollowUp,
  postReminderTask,
} from '../src/services/activity.service';

jest.mock('../src/services/activity.service');

const mockPostPhoneCall = postPhoneCall as jest.MockedFunction<typeof postPhoneCall>;
const mockPostQuoteFollowUp = postQuoteFollowUp as jest.MockedFunction<typeof postQuoteFollowUp>;
const mockPostReminderTask = postReminderTask as jest.MockedFunction<typeof postReminderTask>;

const app = createApp();

describe('POST /api/activity/phone-call', () => {
  beforeEach(() => jest.resetAllMocks());

  const validBody = {
    accountId: 'acc-1',
    contactId: 'con-1',
    subject: 'Follow-up call',
    direction: 'out',
    phoneNumber: '+972501234567',
  };

  it('returns 201 with service result on success', async () => {
    const serviceResult = { phoneCallId: 'pc-1', emailSent: true };
    mockPostPhoneCall.mockResolvedValue(serviceResult as any);

    const res = await request(app).post('/api/activity/phone-call').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(serviceResult);
    expect(mockPostPhoneCall).toHaveBeenCalledWith(expect.objectContaining({
      accountId: validBody.accountId,
      contactId: validBody.contactId,
    }));
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockPostPhoneCall.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).post('/api/activity/phone-call').send(validBody);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
    expect(res.body.error.message).toBeDefined();
  });
});

describe('POST /api/activity/quote-followup', () => {
  beforeEach(() => jest.resetAllMocks());

  const validBody = {
    accountId: 'acc-1',
    contactId: 'con-1',
    quotationNumber: 'Q-100',
  };

  it('returns 201 with service result on success', async () => {
    const serviceResult = { taskId: 'task-1' };
    mockPostQuoteFollowUp.mockResolvedValue(serviceResult as any);

    const res = await request(app).post('/api/activity/quote-followup').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(serviceResult);
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockPostQuoteFollowUp.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).post('/api/activity/quote-followup').send(validBody);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
  });
});

describe('POST /api/activity/reminder-task', () => {
  beforeEach(() => jest.resetAllMocks());

  const validBody = {
    accountId: 'acc-1',
    contactId: 'con-1',
    notes: 'Call back about renewal',
  };

  it('returns 201 with service result on success', async () => {
    const serviceResult = { taskId: 'task-2' };
    mockPostReminderTask.mockResolvedValue(serviceResult as any);

    const res = await request(app).post('/api/activity/reminder-task').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(serviceResult);
  });

  it('returns 500 with error envelope when service throws', async () => {
    mockPostReminderTask.mockRejectedValue({ code: 'SAP_ERROR', message: 'SAP unavailable', traceId: 'test-trace' });

    const res = await request(app).post('/api/activity/reminder-task').send(validBody);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('SAP_ERROR');
  });
});
