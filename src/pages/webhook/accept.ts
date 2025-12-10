import type { APIRoute } from 'astro';
import { updateAdjudicatorStatus } from '../../lib/adjudicator';
import { sendWelcomeEmail } from '../../lib/email';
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
    const adjudicator = await updateAdjudicatorStatus(id, 'accepted');

    if (!adjudicator) {
      return new Response('Adjudicator not found', { status: 404 });
    }

    // Send welcome email
    try {
      await sendWelcomeEmail(adjudicator);
    } catch (emailError) {
      // Log error but don't fail the request
      console.error('Failed to send welcome email:', emailError);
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
    h1 { color: #4CAF50; margin-bottom: 20px; }
    p { color: #666; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <h1>✓ Thank You!</h1>
    <p>Your acceptance has been recorded. We're thrilled to have you on board!</p>
    <p>You will receive a confirmation email shortly with next steps.</p>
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

