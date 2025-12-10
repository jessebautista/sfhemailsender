import { supabase, type Adjudicator } from './supabase';

export async function saveAdjudicators(adjudicators: Array<{ email: string; first_name?: string; last_name?: string }>): Promise<Adjudicator[]> {
  const dataToInsert = adjudicators.map(adj => ({
    email: adj.email,
    first_name: adj.first_name || null,
    last_name: adj.last_name || null,
    status: 'pending' as const,
  }));

  const { data, error } = await supabase
    .from('adjudicators')
    .insert(dataToInsert)
    .select();

  if (error) {
    throw new Error(`Failed to save adjudicators: ${error.message}`);
  }

  return data || [];
}

export async function getAdjudicators(): Promise<Adjudicator[]> {
  const { data, error } = await supabase
    .from('adjudicators')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch adjudicators: ${error.message}`);
  }

  return data || [];
}

export async function updateAdjudicatorStatus(
  id: string,
  status: 'accepted' | 'declined'
): Promise<Adjudicator | null> {
  const { data, error } = await supabase
    .from('adjudicators')
    .update({
      status,
      responded_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update adjudicator status: ${error.message}`);
  }

  return data;
}

export async function markInvitationSent(id: string): Promise<void> {
  const now = new Date().toISOString();
  
  // First, check if this is the first email or a subsequent one
  const { data: adjudicator } = await supabase
    .from('adjudicators')
    .select('date_first_email_sent')
    .eq('id', id)
    .single();

  const updateData: any = {
    status: 'invitation_sent',
    date_last_email_sent: now,
  };

  // If this is the first email, also set date_first_email_sent
  if (!adjudicator?.date_first_email_sent) {
    updateData.date_first_email_sent = now;
  }

  const { error } = await supabase
    .from('adjudicators')
    .update(updateData)
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to mark invitation as sent: ${error.message}`);
  }
}

