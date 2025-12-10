import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveAdjudicators, getAdjudicators, updateAdjudicatorStatus } from './adjudicator';
import { supabase } from './supabase';

// Mock Supabase
vi.mock('./supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}));

describe('Adjudicator Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should save adjudicators to Supabase', async () => {
    const mockSelect = vi.fn();
    const mockInsert = vi.fn().mockReturnValue({
      select: mockSelect,
    });
    mockSelect.mockResolvedValue({
      data: [
        { id: '1', email: 'john@example.com', first_name: 'John', last_name: 'Doe', status: 'pending' },
        { id: '2', email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith', status: 'pending' },
      ],
      error: null,
    });

    (supabase.from as any).mockReturnValue({
      insert: mockInsert,
    });

    const adjudicators = [
      { email: 'john@example.com', first_name: 'John', last_name: 'Doe' },
      { email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' },
    ];

    const result = await saveAdjudicators(adjudicators);

    expect(mockInsert).toHaveBeenCalledWith(
      adjudicators.map(a => ({ ...a, status: 'pending', first_name: a.first_name || null, last_name: a.last_name || null }))
    );
    expect(result).toHaveLength(2);
  });

  it('should get all adjudicators from Supabase', async () => {
    const mockOrder = vi.fn().mockResolvedValue({
      data: [
        { id: '1', email: 'john@example.com', first_name: 'John', last_name: 'Doe', status: 'pending' },
        { id: '2', email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith', status: 'invitation_sent' },
      ],
      error: null,
    });

    const mockSelect = vi.fn().mockReturnValue({
      order: mockOrder,
    });

    (supabase.from as any).mockReturnValue({
      select: mockSelect,
    });

    const result = await getAdjudicators();

    expect(result).toHaveLength(2);
    expect(result[0].email).toBe('john@example.com');
  });

  it('should update adjudicator status', async () => {
    const mockSingle = vi.fn().mockResolvedValue({
      data: { id: '1', email: 'john@example.com', first_name: 'John', last_name: 'Doe', status: 'accepted', responded_at: '2026-01-01' },
      error: null,
    });

    const mockSelect = vi.fn().mockReturnValue({
      single: mockSingle,
    });

    const mockEq = vi.fn().mockReturnValue({
      select: mockSelect,
    });

    const mockUpdate = vi.fn().mockReturnValue({
      eq: mockEq,
    });

    (supabase.from as any).mockReturnValue({
      update: mockUpdate,
    });

    const result = await updateAdjudicatorStatus('1', 'accepted');

    expect(result?.status).toBe('accepted');
    expect(result?.responded_at).toBeDefined();
  });

  it('should handle duplicate emails gracefully', async () => {
    const mockSelect = vi.fn();
    const mockInsert = vi.fn().mockReturnValue({
      select: mockSelect,
    });
    mockSelect.mockResolvedValue({
      data: null,
      error: { code: '23505', message: 'duplicate key value' },
    });

    (supabase.from as any).mockReturnValue({
      insert: mockInsert,
    });

    const adjudicators = [{ email: 'existing@example.com', first_name: 'Existing' }];

    await expect(saveAdjudicators(adjudicators)).rejects.toThrow();
  });
});

