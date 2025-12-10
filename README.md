# Email Sender - Sing for Hope Adjudicator Management

A web application for managing adjudicator invitations for Sing for Hope Pianos NYC 2026. Built with Astro, Resend, and Supabase.

## Features

- 📤 **CSV Upload**: Upload adjudicator email addresses via CSV file
- 💾 **Supabase Storage**: Store adjudicator data in Supabase database
- 📧 **Email Sending**: Send invitation emails individually or in bulk using Resend
- ✅ **Accept/Decline Webhooks**: Track responses via email buttons
- 🎨 **Modern UI**: Clean, responsive admin interface

## Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Resend account and API key

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (for admin operations)
   - `RESEND_API_KEY`: Your Resend API key
   - `RESEND_FROM_EMAIL`: The email address to send from (must be verified in Resend)
   - `PUBLIC_APP_URL`: Your application URL (e.g., `http://localhost:4321` for dev)

3. **Set up Supabase database:**
   Run the migration SQL file in your Supabase SQL editor:
   ```bash
   # Copy the contents of supabase-migration.sql and run it in Supabase SQL Editor
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:4321`

## Usage

### Uploading Adjudicators

1. Prepare a CSV file with the following columns:
   - `email` (required): Valid email address
   - `first_name` (optional): First name
   - `last_name` (optional): Last name

   Example CSV:
   ```csv
   email,first_name,last_name
   john@example.com,John,Doe
   jane@example.com,Jane,Smith
   ```

2. Click "Upload CSV" and select your file
3. Adjudicators will be saved to Supabase with status "pending"

### Sending Invitations

- **Individual**: Click "Send Invitation" button next to each pending adjudicator
- **Bulk**: Click "Send All Pending Invitations" to send to all pending adjudicators at once

### Tracking Responses

Adjudicators can accept or decline invitations via buttons in the email. The status will automatically update in the database, and follow-up emails will be sent:
- **Accept**: Status changes to "accepted", welcome email is sent
- **Decline**: Status changes to "declined", thank you email is sent

## Testing

Run the test suite:
```bash
npm test
```

Watch mode:
```bash
npm run test:watch
```

## Project Structure

```
emailsender/
├── src/
│   ├── lib/
│   │   ├── csv-parser.ts          # CSV parsing utilities
│   │   ├── csv-parser.test.ts     # CSV parser tests
│   │   ├── adjudicator.ts         # Adjudicator database operations
│   │   ├── adjudicator.test.ts    # Adjudicator tests
│   │   ├── email.ts               # Email sending functions
│   │   ├── email.test.ts          # Email tests
│   │   └── supabase.ts            # Supabase client setup
│   └── pages/
│       ├── index.astro             # Main admin UI
│       ├── api/
│       │   ├── upload-csv.ts       # CSV upload endpoint
│       │   ├── adjudicators.ts     # Get adjudicators endpoint
│       │   └── send-email.ts       # Send email endpoint
│       └── webhook/
│           ├── accept.ts           # Accept webhook handler
│           └── decline.ts          # Decline webhook handler
├── supabase-migration.sql          # Database schema
└── invite-templates.md             # Email templates reference
```

## Email Templates

The application uses three email templates:

1. **Invitation Email**: Initial invitation with Accept/Decline buttons
2. **Welcome Email**: Sent after acceptance
3. **Decline Email**: Sent after decline

Templates are defined in `src/lib/email.ts` and based on the content in `invite-templates.md`.

## Status Flow

- `pending`: Adjudicator uploaded, no invitation sent yet
- `invitation_sent`: Invitation email sent, awaiting response
- `accepted`: Adjudicator accepted the invitation (Welcome email sent automatically)
- `declined`: Adjudicator declined the invitation (Thank you email sent automatically)

## Database Schema

The `adjudicators` table includes:
- `email`: Unique email address
- `first_name`: First name (optional)
- `last_name`: Last name (optional)
- `status`: Current status (pending, invitation_sent, accepted, declined)
- `date_first_email_sent`: Timestamp of first invitation email
- `date_last_email_sent`: Timestamp of most recent invitation email
- `responded_at`: Timestamp when adjudicator responded (accepted/declined)

## Authentication

The application uses Supabase Auth for login. You'll need to:
1. Set up authentication in your Supabase project
2. Create a user account for admin access
3. Configure `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` in your `.env` file

The login page is available at `/login` and will redirect authenticated users to the main dashboard.

## Security Notes

- The webhook endpoints are public. Consider adding authentication/authorization in production
- Use environment variables for all sensitive credentials
- The Supabase service role key has full database access - keep it secure
- Consider adding rate limiting for email sending endpoints

## Development

- **Build**: `npm run build`
- **Preview**: `npm run preview` (preview production build)
- **Test**: `npm test`

## License

Private project for Sing for Hope
