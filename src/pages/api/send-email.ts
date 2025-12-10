import type { APIRoute } from 'astro';
import { sendInvitationEmail } from '../../lib/email';
import { getAdjudicators, markInvitationSent } from '../../lib/adjudicator';
import { supabase } from '../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { id, bulk } = await request.json();
    const appUrl = import.meta.env.PUBLIC_APP_URL || 'http://localhost:4321';

    if (bulk) {
      // Send to all pending adjudicators
      const adjudicators = await getAdjudicators();
      const pendingAdjudicators = adjudicators.filter(a => a.status === 'pending');
      
      const results = [];
      for (const adjudicator of pendingAdjudicators) {
        try {
          await sendInvitationEmail(adjudicator, appUrl);
          await markInvitationSent(adjudicator.id!);
          results.push({ id: adjudicator.id, email: adjudicator.email, success: true });
        } catch (error: any) {
          results.push({ id: adjudicator.id, email: adjudicator.email, success: false, error: error.message });
        }
      }

      return new Response(JSON.stringify({ 
        success: true, 
        sent: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length,
        results 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else if (id) {
      // Send to single adjudicator
      const { data: adjudicator, error } = await supabase
        .from('adjudicators')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !adjudicator) {
        return new Response(JSON.stringify({ error: 'Adjudicator not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      await sendInvitationEmail(adjudicator, appUrl);
      await markInvitationSent(adjudicator.id);

      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully' 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ error: 'Missing id or bulk parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

