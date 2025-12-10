import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabaseKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;

// Only throw error if we're not in a test environment
const isTest = import.meta.env.VITEST || import.meta.env.MODE === 'test';

if (!supabaseUrl || !supabaseKey) {
  if (!isTest) {
    throw new Error('Missing Supabase environment variables');
  }
}

export const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null as any; // Will be mocked in tests

export interface Adjudicator {
  id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  status: 'pending' | 'invitation_sent' | 'accepted' | 'declined';
  date_first_email_sent?: string;
  date_last_email_sent?: string;
  responded_at?: string;
  created_at?: string;
  updated_at?: string;
}

