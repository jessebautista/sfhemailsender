import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL || import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables for auth');
}

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    console.log('Login attempt - checking env vars...');
    console.log('Supabase URL exists:', !!supabaseUrl);
    console.log('Anon key exists:', !!supabaseAnonKey);
    
    const { email, password } = await request.json();
    console.log('Login attempt for:', email);

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email and password are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase credentials!');
      return new Response(JSON.stringify({ error: 'Server configuration error. Please check environment variables.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create a Supabase client for auth (using anon key)
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    console.log('Attempting Supabase sign in...');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    if (error) {
      console.error('Supabase login error:', error.message, error.status);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!data.session) {
      console.error('No session returned from Supabase');
      return new Response(JSON.stringify({ error: 'Failed to create session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    console.log('Login successful, setting cookies...');
    
    // Set session cookie with explicit settings
    const cookieOptions = {
      path: '/',
      httpOnly: true,
      secure: import.meta.env.PROD,
      sameSite: 'lax' as const,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    };

    cookies.set('sb-access-token', data.session.access_token, cookieOptions);
    cookies.set('sb-refresh-token', data.session.refresh_token, cookieOptions);

    console.log('Cookies set, returning success');

    return new Response(JSON.stringify({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Login exception:', error);
    return new Response(JSON.stringify({ error: error.message || 'An unexpected error occurred' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

