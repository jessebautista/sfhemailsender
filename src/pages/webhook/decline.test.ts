import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './decline';
import { updateAdjudicatorStatus, sendDeclineEmail } from '../../lib/adjudicator';

vi.mock('../../lib/adjudicator', () => ({
  updateAdjudicatorStatus: vi.fn(),
  sendDeclineEmail: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('Decline Webhook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should update status and send decline email', async () => {
    const mockAdjudicator = {
      id: '1',
      email: 'john@example.com',
      first_name: 'John',
      last_name: 'Doe',
      status: 'declined',
      responded_at: '2026-01-01T00:00:00Z',
    };

    vi.mocked(updateAdjudicatorStatus).mockResolvedValue(mockAdjudicator as any);
    vi.mocked(sendDeclineEmail).mockResolvedValue(undefined);

    const url = new URL('http://localhost/webhook/decline?id=1');
    const response = await GET({ url } as any);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(updateAdjudicatorStatus).toHaveBeenCalledWith('1', 'declined');
    expect(sendDeclineEmail).toHaveBeenCalledWith(mockAdjudicator);
    expect(html).toContain('Thank You');
    expect(html).toContain('appreciate you taking the time');
  });

  it('should return error if missing id parameter', async () => {
    const url = new URL('http://localhost/webhook/decline');
    const response = await GET({ url } as any);

    expect(response.status).toBe(400);
    const text = await response.text();
    expect(text).toContain('Missing adjudicator ID');
  });

  it('should return error if adjudicator not found', async () => {
    vi.mocked(updateAdjudicatorStatus).mockResolvedValue(null);

    const url = new URL('http://localhost/webhook/decline?id=999');
    const response = await GET({ url } as any);

    expect(response.status).toBe(404);
    const text = await response.text();
    expect(text).toContain('Adjudicator not found');
  });
});

