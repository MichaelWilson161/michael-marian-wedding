# Michael & Marian Wedding Invitation

React + Vite wedding invitation. RSVP submissions are saved to Supabase and trigger an email notification to `michaelmagdy524@gmail.com` through Resend.

## Setup
1. Create/open a Supabase project.
2. In Supabase SQL Editor, run `supabase-setup.sql`.
3. Copy `.env.example` to `.env` and fill in the Supabase Project URL and anon/publishable key.
4. Install dependencies: `npm install`.
5. Deploy the Edge Function from this project: `supabase functions deploy notify-wedding-rsvp`.
6. Set the Edge Function secrets:
   - `RESEND_API_KEY`: API key from Resend.
   - `WEDDING_NOTIFICATION_EMAIL`: `michaelmagdy524@gmail.com`.
   - `WEDDING_FROM_EMAIL`: a sender address verified in Resend, e.g. `Wedding RSVP <rsvp@your-verified-domain.com>`.
7. Run locally with `npm run dev`; deploy the website when ready.

## Important email setup
The Gmail address is the **recipient** of notifications; the site does not need your Gmail password. Resend sends the transactional notification to your inbox. For reliable production delivery, verify a domain in Resend and use its verified sender address. Do not put the Resend API key or Supabase service-role key in the Vite `.env` file or browser code.

## RSVP flow
The guest submits name, phone, attendance and party size. The app stores the RSVP in Supabase, then invokes `notify-wedding-rsvp`. An email is sent to Michael with the submitted details. The app reports a notification error separately if the database save succeeds but email delivery fails.
