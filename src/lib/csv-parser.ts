import Papa from 'papaparse';

export interface CSVRow {
  email: string;
  first_name?: string;
  last_name?: string;
}

export async function parseCSV(csvContent: string): Promise<CSVRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: (results) => {
        const rows: CSVRow[] = [];
        
        for (const row of results.data as any[]) {
          if (validateCSVRow(row)) {
            rows.push({
              email: row.email?.trim() || '',
              first_name: row.first_name?.trim() || undefined,
              last_name: row.last_name?.trim() || undefined,
            });
          }
        }
        
        resolve(rows);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export function validateCSVRow(row: any): boolean {
  const email = row.email?.trim();
  if (!email) return false;
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

