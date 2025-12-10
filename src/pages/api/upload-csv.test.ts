import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './upload-csv';
import { parseCSV } from '../../lib/csv-parser';
import { saveAdjudicators } from '../../lib/adjudicator';

vi.mock('../../lib/csv-parser');
vi.mock('../../lib/adjudicator');

describe('Upload CSV API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should upload and save CSV file', async () => {
    const csvContent = 'email,first_name,last_name\njohn@example.com,John,Doe';
    const parsedRows = [{ email: 'john@example.com', first_name: 'John', last_name: 'Doe' }];
    const savedAdjudicators = [{ id: '1', email: 'john@example.com', first_name: 'John', last_name: 'Doe', status: 'pending' }];

    vi.mocked(parseCSV).mockResolvedValue(parsedRows);
    vi.mocked(saveAdjudicators).mockResolvedValue(savedAdjudicators as any);

    const formData = new FormData();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    formData.append('file', blob, 'test.csv');

    const request = new Request('http://localhost/api/upload-csv', {
      method: 'POST',
      body: formData,
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.count).toBe(1);
    expect(parseCSV).toHaveBeenCalledWith(csvContent);
    expect(saveAdjudicators).toHaveBeenCalledWith(parsedRows);
  });

  it('should return error if no file provided', async () => {
    const formData = new FormData();
    const request = new Request('http://localhost/api/upload-csv', {
      method: 'POST',
      body: formData,
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('No file provided');
  });

  it('should return error if CSV has no valid rows', async () => {
    const csvContent = 'email,name\n';
    vi.mocked(parseCSV).mockResolvedValue([]);

    const formData = new FormData();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    formData.append('file', blob, 'test.csv');

    const request = new Request('http://localhost/api/upload-csv', {
      method: 'POST',
      body: formData,
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('No valid rows found in CSV');
  });

  it('should handle parsing errors', async () => {
    vi.mocked(parseCSV).mockRejectedValue(new Error('Invalid CSV format'));

    const formData = new FormData();
    const blob = new Blob(['invalid csv'], { type: 'text/csv' });
    formData.append('file', blob, 'test.csv');

    const request = new Request('http://localhost/api/upload-csv', {
      method: 'POST',
      body: formData,
    });

    const response = await POST({ request } as any);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toContain('Invalid CSV format');
  });
});

