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

## Production notes

- Set a strong `AUTH_SECRET`, serve over HTTPS (cookies become `Secure` in production), and use a managed Postgres.
- The login throttle is in-memory (per instance); use Redis or similar when running several instances.
- Public RSVP endpoint has no rate limit; put it behind your platform's WAF/rate limiter.
- Accounts are created by the admin; there is no self-service sign-up (add it together with billing + email verification).
- Not built yet: payments (Razorpay), email delivery / "forgot password", WhatsApp provider, white-label branding.
