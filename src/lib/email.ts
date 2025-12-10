import { Resend } from 'resend';
import type { Adjudicator } from './supabase';

// Lazy initialization to avoid errors in tests
let resendInstance: Resend | null = null;
const getResend = () => {
  if (!resendInstance) {
    const apiKey = import.meta.env.RESEND_API_KEY || 'test-key';
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
};

const fromEmail = import.meta.env.RESEND_FROM_EMAIL || 'noreply@singforhope.org';

function getInvitationEmailTemplate(adjudicator: Adjudicator, appUrl: string, webhookSecret?: string): string {
  const firstName = adjudicator.first_name || '';
  const lastName = adjudicator.last_name || '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || '[Adjudicator Name]';
  
  // Add webhook secret to URLs if provided
  const secretParam = webhookSecret ? `&secret=${webhookSecret}` : '';
  const acceptUrl = `${appUrl}/webhook/accept?id=${adjudicator.id}${secretParam}`;
  const declineUrl = `${appUrl}/webhook/decline?id=${adjudicator.id}${secretParam}`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <p>Dear ${fullName},</p>
  
  <p>As Sing for Hope prepares to celebrate its 25th Anniversary as an organization in 2026, we are thrilled to be launching the iconic Sing for Hope Pianos New York City 2026 in May. To honor this milestone, this year's activation will feature 25 artist-designed pianos: one for each year of our commitment to creating a better world through the arts.</p>
  
  <p>We officially invite you to join our prestigious Artist Adjudication Panel to help select the inspiring and impactful designs that will define this historic year.</p>
  
  <p><strong>Sing for Hope Pianos</strong> is a global arts program that creates artist-designed pianos, places them in public spaces for everyone to enjoy, then transports and activates them year-round in schools, hospitals, and community centers worldwide. Sing for Hope has provided more pianos for under-resourced public schools than any other organization in the world.</p>
  
  <p>Local artists will submit their design renderings from January 10, 2026, through February 13, 2026. We anticipate that the adjudication process will take place between February 21, 2026, and February 25, 2026, and we will send you a reminder email with confirmed dates in February.</p>
  
  <p>Our Adjudication Panel, a dynamic group of artists, cultural leaders, and community advocates, will evaluate each submission anonymously on a scale of 1 to 10. Your selection directly shapes the artwork that millions will experience, transforming our city's landscape with color, music, and hope.</p>
  
  <p>Joining our 25th Anniversary panel means becoming an integral part of Sing for Hope's legacy. It's a vital, high-impact contribution that requires only a small amount of your time.</p>
  
  <p>To accept this special invitation and help us make our 25th year our most vibrant yet, please click one of the buttons below:</p>
  
  <div style="margin: 30px 0; text-align: center;">
    <a href="${acceptUrl}" style="display: inline-block; background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-right: 10px; font-weight: bold;">Accept</a>
    <a href="${declineUrl}" style="display: inline-block; background-color: #f44336; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Decline</a>
  </div>
  
  <p>We are truly excited at the prospect of partnering with you!</p>
  
  <p>With Hope and Gratitude,<br>The Sing for Hope Team</p>
</body>
</html>
  `.trim();
}

function getWelcomeEmailTemplate(adjudicator: Adjudicator): string {
  const firstName = adjudicator.first_name || '';
  const lastName = adjudicator.last_name || '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || '[Adjudicator Name]';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <p>Dear ${fullName},</p>
  
  <p>We are honored to welcome you as an artistic adjudicator for the upcoming Sing for Hope Pianos New York City: 2026 season, a particularly special year as we celebrate Sing for Hope's 25th Anniversary!</p>
  
  <p>The Sing for Hope Pianos rely on the vision of our Artist Partners, and that process begins with you. By helping us select the final designs for the upcoming season, you are directly shaping the artwork that will bring hope and healing to the communities that need it most, in public spaces, hospitals, and schools.</p>
  
  <p><strong>Next Steps:</strong> Keep an eye on your inbox around February 21st. You will receive a direct link to the adjudication portal where you can view the design proposals and submit your evaluations.</p>
  
  <p>Thank you for lending your time and talent to help us bring the promise of "Art For All" to life.</p>
  
  <p>The Sing for Hope Team</p>
</body>
</html>
  `.trim();
}

function getDeclineEmailTemplate(adjudicator: Adjudicator): string {
  const firstName = adjudicator.first_name || '';
  const lastName = adjudicator.last_name || '';
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || '[Name]';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <p>Dear ${fullName},</p>
  
  <p>Thank you for your response. We understand that you are unable to join us this year as an artistic adjudicator.</p>
  
  <p>We truly appreciate your consideration and are grateful to have you as a part of the Sing for Hope community. We hope to have the chance to work with you in the future!</p>
  
  <p>Best,<br>The Sing for Hope Team</p>
</body>
</html>
  `.trim();
}

export async function sendInvitationEmail(adjudicator: Adjudicator, appUrl: string): Promise<void> {
  const webhookSecret = import.meta.env.WEBHOOK_SECRET;
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: adjudicator.email,
    subject: 'Invitation to Adjudicate - Response Requested',
    html: getInvitationEmailTemplate(adjudicator, appUrl, webhookSecret),
  });

  if (error) {
    throw new Error(`Failed to send invitation email: ${error.message}`);
  }
}

export async function sendWelcomeEmail(adjudicator: Adjudicator): Promise<void> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: adjudicator.email,
    subject: 'Welcome to the Sing for Hope Pianos NYC: 2026 Adjudication Panel',
    html: getWelcomeEmailTemplate(adjudicator),
  });

  if (error) {
    throw new Error(`Failed to send welcome email: ${error.message}`);
  }
}

export async function sendDeclineEmail(adjudicator: Adjudicator): Promise<void> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: adjudicator.email,
    subject: 'Invitation to Adjudicate, Thank you for Your Consideration',
    html: getDeclineEmailTemplate(adjudicator),
  });

  if (error) {
    throw new Error(`Failed to send decline email: ${error.message}`);
  }
}

