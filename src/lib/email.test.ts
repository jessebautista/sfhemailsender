import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendInvitationEmail, sendWelcomeEmail, sendDeclineEmail } from './email';
import { Resend } from 'resend';

// Mock Resend
const mockSend = vi.fn();
vi.mock('resend', () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: mockSend,
    },
  })),
}));

describe('Email Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSend.mockResolvedValue({ id: 'email-id', error: null });
  });

  it('should send invitation email with accept/decline buttons', async () => {
    const adjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
    };

    const appUrl = 'http://localhost:4321';
    await sendInvitationEmail(adjudicator as any, appUrl);

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toBe(adjudicator.email);
    expect(callArgs.subject).toBe('Invitation to Adjudicate - Response Requested');
    expect(callArgs.html).toContain('Accept');
    expect(callArgs.html).toContain('Decline');
    expect(callArgs.html).toContain('John Doe');
  });

  it('should include correct webhook URLs in email', async () => {
    const adjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
    };

    const appUrl = 'http://localhost:4321';
    await sendInvitationEmail(adjudicator as any, appUrl);

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.html).toContain(`${appUrl}/webhook/accept?id=1`);
    expect(callArgs.html).toContain(`${appUrl}/webhook/decline?id=1`);
  });

  it('should send welcome email after acceptance', async () => {
    const adjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
    };

    await sendWelcomeEmail(adjudicator as any);

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toBe(adjudicator.email);
    expect(callArgs.subject).toBe('Welcome to the Sing for Hope Pianos NYC: 2026 Adjudication Panel');
    expect(callArgs.html).toContain('John Doe');
  });

  it('should send decline email after decline', async () => {
    const adjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
    };

    await sendDeclineEmail(adjudicator as any);

    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toBe(adjudicator.email);
    expect(callArgs.subject).toBe('Invitation to Adjudicate, Thank you for Your Consideration');
    expect(callArgs.html).toContain('John Doe');
  });

  it('should handle email sending errors', async () => {
    mockSend.mockResolvedValueOnce({ id: null, error: { message: 'Invalid email' } });

    const adjudicator = {
      id: '1',
      email: 'invalid-email',
      first_name: 'Test',
    };

    await expect(sendInvitationEmail(adjudicator as any, 'http://localhost:4321')).rejects.toThrow();
  });
});

