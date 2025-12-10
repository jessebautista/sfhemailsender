import type { APIRoute } from 'astro';
import { parseCSV } from '../../lib/csv-parser';
import { saveAdjudicators } from '../../lib/adjudicator';

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const csvContent = await file.text();
    const rows = await parseCSV(csvContent);

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: 'No valid rows found in CSV' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const adjudicators = await saveAdjudicators(rows);

    return new Response(JSON.stringify({ 
      success: true, 
      count: adjudicators.length,
      adjudicators 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

