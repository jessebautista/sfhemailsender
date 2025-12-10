import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './send-email';
import { sendInvitationEmail } from '../../lib/email';
import { getAdjudicators, markInvitationSent } from '../../lib/adjudicator';
import { supabase } from '../../lib/supabase';

vi.mock('../../lib/email');
vi.mock('../../lib/adjudicator');
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('Send Email API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send email to single adjudicator', async () => {
    const mockAdjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
      status: 'pending',
    };

    (supabase.from as any).mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: mockAdjudicator,
            error: null,
          }),
        }),
      }),
    });

    vi.mocked(sendInvitationEmail).mockResolvedValue(undefined);
    vi.mocked(markInvitationSent).mockResolvedValue(undefined);

    const request = new Request('http://localhost/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: '1' }),
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(sendInvitationEmail).toHaveBeenCalledWith(
      mockAdjudicator,
      expect.any(String)
    );
    expect(markInvitationSent).toHaveBeenCalledWith('1');
  });

  it('should send bulk emails to all pending adjudicators', async () => {
    const mockAdjudicators = [
      { id: '1', email: 'john@example.com', status: 'pending' },
      { id: '2', email: 'jane@example.com', status: 'pending' },
      { id: '3', email: 'bob@example.com', status: 'invitation_sent' },
    ];

    vi.mocked(getAdjudicators).mockResolvedValue(mockAdjudicators as any);
    vi.mocked(sendInvitationEmail).mockResolvedValue(undefined);
    vi.mocked(markInvitationSent).mockResolvedValue(undefined);

    const request = new Request('http://localhost/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bulk: true }),
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.sent).toBe(2); // Only pending ones
    expect(sendInvitationEmail).toHaveBeenCalledTimes(2);
  });

  it('should return error if adjudicator not found', async () => {
    (supabase.from as any).mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: 'Not found' },
          }),
        }),
      }),
    });

    const request = new Request('http://localhost/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: '999' }),
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Adjudicator not found');
  });

  it('should return error if missing parameters', async () => {
    const request = new Request('http://localhost/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Missing id or bulk');
  });
});

