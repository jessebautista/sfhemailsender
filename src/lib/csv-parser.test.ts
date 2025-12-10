import { describe, it, expect } from 'vitest';
import { parseCSV, validateCSVRow } from './csv-parser';

describe('CSV Parser', () => {
  it('should parse valid CSV with email, first_name, and last_name columns', async () => {
    const csvContent = 'email,first_name,last_name\njohn@example.com,John,Doe\njane@example.com,Jane,Smith';
    const result = await parseCSV(csvContent);
    
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ email: 'john@example.com', first_name: 'John', last_name: 'Doe' });
    expect(result[1]).toEqual({ email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' });
  });

  it('should parse CSV with only email column', async () => {
    const csvContent = 'email\njohn@example.com\njane@example.com';
    const result = await parseCSV(csvContent);
    
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ email: 'john@example.com', first_name: undefined, last_name: undefined });
    expect(result[1]).toEqual({ email: 'jane@example.com', first_name: undefined, last_name: undefined });
  });

  it('should handle empty CSV', async () => {
    const csvContent = 'email,name\n';
    const result = await parseCSV(csvContent);
    
    expect(result).toHaveLength(0);
  });

  it('should validate email format', () => {
    expect(validateCSVRow({ email: 'valid@example.com', first_name: 'Test' })).toBe(true);
    expect(validateCSVRow({ email: 'invalid-email', first_name: 'Test' })).toBe(false);
    expect(validateCSVRow({ email: '', first_name: 'Test' })).toBe(false);
  });

  it('should handle CSV with extra columns', async () => {
    const csvContent = 'email,first_name,last_name,extra\njohn@example.com,John,Doe,Extra Data';
    const result = await parseCSV(csvContent);
    
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ email: 'john@example.com', first_name: 'John', last_name: 'Doe' });
  });
});

