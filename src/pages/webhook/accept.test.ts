import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './accept';
import { updateAdjudicatorStatus, sendWelcomeEmail } from '../../lib/adjudicator';

vi.mock('../../lib/adjudicator', () => ({
  updateAdjudicatorStatus: vi.fn(),
  sendWelcomeEmail: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('Accept Webhook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update status and send welcome email', async () => {
    const mockAdjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
      status: 'accepted',
      responded_at: '2026-01-01T00:00:00Z',
    };

    vi.mocked(updateAdjudicatorStatus).mockResolvedValue(mockAdjudicator as any);
    vi.mocked(sendWelcomeEmail).mockResolvedValue(undefined);

    const url = new URL('http://localhost/webhook/accept?id=1');
    const response = await GET({ url } as any);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(updateAdjudicatorStatus).toHaveBeenCalledWith('1', 'accepted');
    expect(sendWelcomeEmail).toHaveBeenCalledWith(mockAdjudicator);
    expect(html).toContain('Thank You');
    expect(html).toContain('acceptance has been recorded');
  });

  it('should return error if missing id parameter', async () => {
    const url = new URL('http://localhost/webhook/accept');
    const response = await GET({ url } as any);

    expect(response.status).toBe(400);
    const text = await response.text();
    expect(text).toContain('Missing adjudicator ID');
  });

  it('should return error if adjudicator not found', async () => {
    vi.mocked(updateAdjudicatorStatus).mockResolvedValue(null);

    const url = new URL('http://localhost/webhook/accept?id=999');
    const response = await GET({ url } as any);

    expect(response.status).toBe(404);
    const text = await response.text();
    expect(text).toContain('Adjudicator not found');
  });

  it('should handle email sending errors gracefully', async () => {
    const mockAdjudicator = {
      id: '1',
      email: 'john@example.com',
      status: 'accepted',
    };

    vi.mocked(updateAdjudicatorStatus).mockResolvedValue(mockAdjudicator as any);
    vi.mocked(sendWelcomeEmail).mockRejectedValue(new Error('Email failed'));

    const url = new URL('http://localhost/webhook/accept?id=1');
    const response = await GET({ url } as any);

    // Should still succeed even if email fails
    expect(response.status).toBe(200);
  });
});

