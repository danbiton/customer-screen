import { sendMail, _resetMailer } from '../src/services/mailer';
import { _resetEmailConfig } from '../src/config/ssm';

const mockSend = jest.fn();

jest.mock('@aws-sdk/client-ses', () => ({
  SESClient: jest.fn().mockImplementation(() => ({ send: mockSend })),
  SendEmailCommand: jest.fn().mockImplementation((input) => input),
}));

jest.mock('../src/config/ssm', () => ({
  getEmailConfig: jest.fn(),
  _resetEmailConfig: jest.fn(),
}));

import { getEmailConfig } from '../src/config/ssm';

const mockGetEmailConfig = getEmailConfig as jest.MockedFunction<typeof getEmailConfig>;

describe('mailer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    _resetMailer();
    _resetEmailConfig();
  });

  it('sends email and returns true when config is valid', async () => {
    mockGetEmailConfig.mockResolvedValue({
      fromAddress: 'noreply@example.com',
      fixedRecipients: ['fixed@example.com'],
    });
    mockSend.mockResolvedValue({});

    const result = await sendMail({
      to: ['extra@example.com'],
      subject: 'Account updated',
      htmlBody: '<p>Hello</p>',
      textBody: 'Hello',
    });

    expect(result).toBe(true);
    expect(mockSend).toHaveBeenCalledTimes(1);
    const cmd = mockSend.mock.calls[0][0] as { Destination: { ToAddresses: string[] }; Source: string };
    expect(cmd.Source).toBe('noreply@example.com');
    expect(cmd.Destination.ToAddresses).toEqual(
      expect.arrayContaining(['fixed@example.com', 'extra@example.com']),
    );
  });

  it('returns false when fromAddress is not configured', async () => {
    mockGetEmailConfig.mockResolvedValue({ fromAddress: '', fixedRecipients: [] });

    const result = await sendMail({ subject: 'Test', htmlBody: '<p>Hi</p>', textBody: 'Hi' });

    expect(result).toBe(false);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('returns false when there are no recipients', async () => {
    mockGetEmailConfig.mockResolvedValue({
      fromAddress: 'noreply@example.com',
      fixedRecipients: [],
    });

    const result = await sendMail({ subject: 'Test', htmlBody: '<p>Hi</p>', textBody: 'Hi' });

    expect(result).toBe(false);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('deduplicates recipients from fixed list and per-call extras', async () => {
    mockGetEmailConfig.mockResolvedValue({
      fromAddress: 'noreply@example.com',
      fixedRecipients: ['dup@example.com'],
    });
    mockSend.mockResolvedValue({});

    await sendMail({
      to: ['dup@example.com', 'other@example.com'],
      subject: 'Test',
      htmlBody: '<p>Hi</p>',
      textBody: 'Hi',
    });

    const cmd = mockSend.mock.calls[0][0] as { Destination: { ToAddresses: string[] } };
    expect(cmd.Destination.ToAddresses).toEqual(['dup@example.com', 'other@example.com']);
  });

  it('sends to fixed recipients only when no extras provided', async () => {
    mockGetEmailConfig.mockResolvedValue({
      fromAddress: 'noreply@example.com',
      fixedRecipients: ['a@example.com', 'b@example.com'],
    });
    mockSend.mockResolvedValue({});

    const result = await sendMail({ subject: 'Test', htmlBody: '<p>Hi</p>', textBody: 'Hi' });

    expect(result).toBe(true);
    const cmd = mockSend.mock.calls[0][0] as { Destination: { ToAddresses: string[] } };
    expect(cmd.Destination.ToAddresses).toEqual(['a@example.com', 'b@example.com']);
  });
});
