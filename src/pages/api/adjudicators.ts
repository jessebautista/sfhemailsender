import type { APIRoute } from 'astro';
import { getAdjudicators } from '../../lib/adjudicator';

export const GET: APIRoute = async () => {
  try {
    const adjudicators = await getAdjudicators();
    return new Response(JSON.stringify(adjudicators), {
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

