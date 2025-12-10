import type { APIRoute } from 'astro';
import { updateAdjudicatorStatus } from '../../lib/adjudicator';
import { sendDeclineEmail } from '../../lib/email';
import { supabase } from '../../lib/supabase';

export const GET: APIRoute = async ({ url }) => {
  try {
    const id = url.searchParams.get('id');
    const secret = url.searchParams.get('secret');
    const expectedSecret = import.meta.env.WEBHOOK_SECRET;

    if (!id) {
      return new Response('Missing adjudicator ID', { status: 400 });
    }

    // Verify webhook secret if configured
    if (expectedSecret && secret !== expectedSecret) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Update status
    const adjudicator = await updateAdjudicatorStatus(id, 'declined');

    if (!adjudicator) {
      return new Response('Adjudicator not found', { status: 404 });
    }

    // Send decline email
    try {
      await sendDeclineEmail(adjudicator);
    } catch (emailError) {
      // Log error but don't fail the request
      console.error('Failed to send decline email:', emailError);
    }

    // Return success page
    return new Response(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You - Sing for Hope</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .container {
      background: white;
      padding: 40px;
      border-radius: 10px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      text-align: center;
      max-width: 500px;
    }
    h1 { color: #764ba2; margin-bottom: 20px; }
    p { color: #666; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Thank You</h1>
    <p>We appreciate you taking the time to respond.</p>
    <p>We hope to have the opportunity to work with you in the future!</p>
  </div>
</body>
</html>
    `, {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });
  } catch (error: any) {
    return new Response(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Error - Sing for Hope</title>
</head>
<body>
  <h1>Error</h1>
  <p>${error.message}</p>
</body>
</html>
    `, {
      status: 500,
      headers: { 'Content-Type': 'text/html' },
    });
  }
};

