# Wedding Guest Manager

A modern RSVP platform for Indian weddings: guest list, private digital invitations (link + QR), RSVPs,
food preferences, reminders and live response monitoring.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · PostgreSQL + Prisma · Recharts · Zod · JWT cookie auth (jose + bcrypt)

## Quick start

```bash
npm install
cp .env.example .env          # then set AUTH_SECRET (openssl rand -base64 32)
npm run setup                 # starts a local Postgres on :5433, creates tables, loads sample data
npm run dev                   # http://localhost:3000
```

Two accounts are seeded (credentials come from `.env`; change the defaults before real use):

| Role | Variables | Lands on |
|---|---|---|
| **Platform admin** (you) | `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `/admin` |
| Demo client (sample wedding) | `SEED_ORGANIZER_EMAIL` / `SEED_ORGANIZER_PASSWORD` | `/dashboard` |

`npm run setup` uses a **project-local** PostgreSQL cluster (`.pgdata/`, no sudo, system DB untouched).
To use your own Postgres instead, set `DATABASE_URL` in `.env` and run `npm run db:push && npm run db:seed`.
After a reboot, restart the local cluster with `npm run db:local`.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Signs organizer session cookies (16+ chars) |
| `APP_URL` | Public base URL (invitation links use the browser origin) |
| `SEED_ORGANIZER_EMAIL`, `SEED_ORGANIZER_PASSWORD` | Demo client created by `npm run db:seed` |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Platform admin created by `npm run db:seed` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay API keys. Blank = online payment off |
| `RAZORPAY_WEBHOOK_SECRET` | Secret of the Razorpay webhook (see *Payments*) |
| `RAZORPAY_AGENCY_PLAN_ID` | Razorpay plan id for the monthly Agency subscription |
| `RESEND_API_KEY`, `MAIL_FROM` | Email via Resend. Blank = emails are only printed to the server log |

## Scripts

`dev` · `build` · `start` · `lint` (type-check) · `test` · `db:local` · `db:push` · `db:seed` · `db:reset` · `setup`

## Selling it: managing clients (`/admin`)

Sign in as the platform admin to run the business:

- **New client** — couple or planner/agency. A secure temporary password is generated and shown **once** with a copy-ready
  message (login URL, email, password). Passwords are stored hashed; they can be reset but never retrieved.
- **Plans & limits** — per wedding: Trial (25 guests), Starter (150), Premium (500), Agency (1000), or a custom guest limit.
  Limits are enforced on add and CSV import (sample data doesn't count). Edit the defaults in `src/lib/plans.ts`.
- **Wedding lifecycle** — each wedding turns **read-only** 30 days after the wedding date (adjustable per wedding). Clients can
  still view and export; only you can extend it.
- **Planners** — a client can own several weddings (limit set by you) and switch between them in the sidebar.
- **Suspend / reactivate** — blocks sign-in immediately (e.g. non-payment). Guests' invitation links keep working.
- **View as client** — a 2-hour support session that mirrors the client's screens, with a banner and a one-click exit.
- **Audit log** — account creation, plan changes, suspension, password resets, deletions and support sessions are recorded.
- **Tenant isolation** — every API route scopes data to the signed-in client's current wedding; verified by tests.

Clients change their own password under *Wedding Details → Account*.

## Self sign-up and payments (Razorpay)

- **Sign-up** (`/signup`): anyone can create an account with their first wedding on the free **Trial** (25 guests).
  The pricing cards on the home page open `/signup?plan=…` and continue to Billing after sign-up.
  A confirmation email is sent; until the address is confirmed a banner is shown and payments are blocked
  (the Trial works normally). Accounts the admin creates are not asked to confirm.
- **Billing** (`/billing`, in the sidebar):
  - **Starter / Premium**: a one-time payment per wedding. Starter → Premium pays only the difference.
    The plan and guest limit change as soon as the payment is confirmed.
  - **Agency**: ₹14,999 a month by UPI Autopay or card (Razorpay Subscriptions). While it is paid the client gets
    10 weddings with 1000 guests each, and their Trial weddings move to Agency. Weddings bought per wedding keep their plan.
    If a charge fails or they cancel, Agency weddings turn **read-only 3 days after the paid month ends**
    (view and export still work) until they subscribe again. Cancelling stops at the end of the paid month.
  - Payment history with a link to each payment's invoice. Refunds are handled in the Razorpay dashboard.
- Prices live in `src/lib/plans.ts` (`PLAN_PRICE`, in paise). The server always works out the amount.
- Every payment is confirmed twice, by the checkout callback and by the webhook; both are idempotent,
  so a closed browser or a repeated webhook never loses or double-applies a payment.
- **Admin**: each client page shows their subscription, payments and **Agency paid until**. Change that date to extend
  access by hand (e.g. after a UPI payment), or clear it for clients you bill manually (their Agency weddings never lock).
  Manual plan changes work as before.

## Planner branding (white-label)

Planners (and anyone with an Agency wedding) get a **Branding** page: logo (PNG/JPG/WebP, max 300 KB, stored in the
database), company name, tagline, phone and website/Instagram. On **Agency** weddings, guest invitations then show
"Celebration planned by …" under the cover, at the end of the invitation and on the thank-you screen.

- Hidden when the wedding isn't on Agency, the Agency subscription has lapsed, the company name is blank, or the
  planner turns it off for that wedding ("Show my branding on this wedding's invitations").
- The logo type is read from the file's bytes (SVG is refused); logos are served from `/api/branding/logo/<userId>`
  with long caching. Website input is turned into a safe http(s) link ("@handle" becomes an Instagram link).

## Invoices (GST)

Every paid payment (upgrade or monthly Agency charge) gets an invoice automatically, numbered without gaps per
financial year: `WGM/2026-27/0001`. Customers open them from **Billing** and print or save them as PDF; the receipt
email links to the invoice.

- **Admin → Invoices → Invoice settings**: legal name, address, state, GSTIN, prefix, SAC (default 998314) and GST
  rate. Nothing is issued until name, address and state are filled in; payments made before that get their invoice
  as soon as the settings are saved.
- **Not GST-registered** (GSTIN blank): a plain *Invoice* with no GST, marked "Supplier not registered under GST".
- **Registered** (GSTIN filled in): a *Tax invoice*. Prices include GST, so taxable value = price × 100/118. Customer
  in the seller's state (or state unknown) → CGST + SGST; other state → IGST.
- Customers can add their business name, address, state and GSTIN under **Billing → Invoice details** (used on
  later invoices). Invoices store a copy of both parties' details, so later edits never change an issued invoice.
- **Admin → Invoices**: list per financial year, totals, and **Export CSV** for your accountant / GST return.
- Get the SAC and invoice format checked by your CA once before going live.

## Email: confirmation, password reset, receipts

- **Confirm email**: link valid 48 hours; "Resend email" in the banner (max 3 links an hour).
- **Forgot password** (`/forgot-password`, linked from sign-in): link valid 1 hour, single use. The reply is the same
  whether or not the account exists. Resetting confirms the email too, so if someone signed up with another person's
  address, the real owner can take the account over this way.
- **Signing out everywhere**: resetting or changing a password, or an admin password reset, ends all other sessions.
- **Payment emails**: a receipt for every upgrade and monthly Agency charge, and a warning when an Agency charge fails.
- Links are stored only as SHA-256 hashes. Emails link to `APP_URL`, so set it to the public address in production.

**Sending**: set `RESEND_API_KEY` and `MAIL_FROM` (a sender on a domain verified at resend.com). Without them nothing
is sent: in development the full email, with its link, is printed in the `npm run dev` terminal so every flow can be
tried; in production only a warning is logged, so set a provider before going live. Another provider (e.g. SMTP)
can be added in `src/lib/mail.ts`.

### Switching Razorpay on

1. Create an account at razorpay.com. Test Mode works without KYC; Live Mode needs KYC.
2. **API keys**: Account & Settings → API Keys → Generate. Put them in `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
3. **Agency plan**: Subscriptions → Plans → Create plan: monthly, every 1 month, ₹14,999. Put its `plan_…` id in
   `RAZORPAY_AGENCY_PLAN_ID`. (Subscriptions may need to be enabled for your account first.)
4. **Webhook**: Account & Settings → Webhooks → Add: URL `https://<your-domain>/api/billing/webhook`, a secret of
   your choice (also in `RAZORPAY_WEBHOOK_SECRET`), events `order.paid`, `payment.failed` and all `subscription.*`.
   Razorpay can't reach `localhost`; to test webhooks locally use a tunnel (e.g. ngrok/cloudflared).
5. Restart the app. Test with Razorpay's test cards / UPI id `success@razorpay`, then switch to Live keys.

After pulling these changes, run `npm run db:push` once (new Payment, Subscription and AuthToken tables).

## How it works

- **Organizer area** (login required, enforced by `src/middleware.ts` and again in every API route): Dashboard, Guests,
  Invitations, RSVPs, Food Preferences, Reminders, Live Updates, Wedding Details.
- **Guest area** `/i/<token>`: each guest has an unguessable private link. Cover → invitation → "WILL YOU ATTEND?" →
  food preference → confirmation. The token authorises that guest to view and *update* their own response; one guest
  is one record, so resubmitting never creates a duplicate.
- **Sample data:** the seed loads 38 clearly-flagged demonstration guests. A banner shows while any exist; "Clear sample
  data" removes them without touching guests you add. Sample guests become real the moment they respond.
- **Seats vs attendees:** each invitation reserves N seats (+1 if plus-one allowed); a guest can attend 1..N(+1).
- **Food:** one preference per responding party, counted per attendee for catering totals.

## Messaging (WhatsApp / SMS / Email)

No provider is integrated. Reminders are stored and scheduled, and the UI states plainly that nothing is sent
("Scheduled · not connected"). Nothing is ever marked delivered. The Invitations page offers a WhatsApp
click-to-chat link with a pre-filled message that you send yourself, then tap **Mark sent**.
To add a provider, run a worker that selects due `SCHEDULED` reminders and updates `status` to `SENT`/`FAILED`.

## Deploying (Vercel + Neon)

1. **Neon** (Postgres): create a project in Asia Pacific (Singapore). Copy two connection strings: the *pooled* one
   (host has `-pooler`) for the app, and the *direct* one for schema changes.
2. Create tables and the admin, from your machine, with the **direct** string:
   `DATABASE_URL="<direct>" npx prisma db push` then
   `DATABASE_URL="<direct>" SEED_ADMIN_EMAIL=… SEED_ADMIN_PASSWORD=… npm run db:admin` (admin only, no demo data).
3. **Vercel**: import the GitHub repo. Environment variables: `DATABASE_URL` (pooled string), `AUTH_SECRET`
   (new random value, see `.env.production.local`), `APP_URL` (the site address, e.g. `https://xyz.vercel.app`),
   plus `RAZORPAY_*`, `RESEND_API_KEY`, `MAIL_FROM` when you have them. Functions run in Singapore (`vercel.json`),
   next to the database.
4. After changing `prisma/schema.prisma`, run step 2's `db push` against the live database before deploying.

## Production notes

- Set a strong `AUTH_SECRET`, serve over HTTPS (cookies become `Secure` in production), and use a managed Postgres.
- The login throttle is in-memory (per instance); use Redis or similar when running several instances.
- Public RSVP endpoint has no rate limit; put it behind your platform's WAF/rate limiter.
- Sign-up and forgot-password are throttled per IP in memory (per instance).
- Not built yet: WhatsApp provider, seating chart. Credit notes for refunds are not automated (issue them manually).
