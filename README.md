# VICFARM

Digital poultry farm platform: a public marketing website plus a private farm management system for layers, broilers and noilers.

This repository currently contains the **design and database foundation** deliverable:

| Deliverable | Location | Purpose |
| --- | --- | --- |
| UI/UX and screen-by-screen specification | `docs/01-ui-ux-specification.md` | Design system, navigation, role-based homes, every screen, forms, states, offline behaviour |
| Database schema reference | `docs/02-database-schema.md` | Data model, table dictionary, relationships, business rules, permissions |
| Implementation task backlog | `docs/03-implementation-tasks.md` | Ordered, implementation-ready tasks with acceptance criteria |
| Supabase migrations | `supabase/migrations/` | Executable PostgreSQL schema, triggers, views, RLS, seed data, storage policies |

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL, Auth, Storage, RLS)
- Recharts, Zod, React Hook Form
- Vercel deployment

## Applying the database

The migrations are written for a fresh Supabase project. Apply them in filename order with the Supabase CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

Or paste each file, in order, into the Supabase SQL editor.

After the first user signs up, the `handle_new_user` trigger creates their profile and makes the **first user the owner**. All later users default to `attendant` until the owner changes their login role under **Employees > Staff login accounts**. Migration `0004_fix_owner_and_staff_accounts.sql` makes this resilient: if every owner is deleted, the next real sign-up becomes owner again, and orphan profiles from deleted auth users are ignored and cleaned up.

Email verification is disabled. Migration `0005_remove_email_verification.sql` auto-confirms new accounts and activates existing ones; also turn OFF **Confirm email** in Supabase Dashboard → Authentication → Sign In / Providers → Email so no confirmation emails are sent.

Poultry houses are fully editable in **Settings > Poultry houses** (name, capacity, use, location, notes), and each house's active status can be toggled there.

### Starting over from scratch
If no one can sign in as Owner (forgotten passwords, unconfirmed accounts, or a broken role), run `supabase/fresh_start.sql` in the Supabase SQL Editor. It deletes all login accounts and leftover profiles while keeping farm settings, and re-installs the triggers. After that, sign up again — the first new account automatically becomes Owner. Clear the browser's site data (or sign out in the app) before signing up so no stale session interferes.

### Fixing the Owner account (role still shows Attendant)
1. Run `supabase/owner_login_fix.sql` in the Supabase SQL Editor. It prints your accounts, activates the owner emails, and forces their profile rows to `role = owner, is_active = true`. If your email is not listed, create the account in the app first, then run it again.
2. Make sure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` exist in Vercel → Settings → Environment Variables (Production) and redeploy. Staff management uses the owner's own sign-in, so no service-role key is required.
3. Sign out (or clear site data), sign in again. The app also ships a `my_profile()` database fallback, so the role is read reliably even if table policies block direct reads.

Staff logins are created from **Employees > Staff login accounts** after the Owner signs in. This works with the owner's signed-in session; `SUPABASE_SERVICE_ROLE_KEY` is optional and only used by the legacy account-activation fallback.

To wipe demo or test workspace records and start with a clean farm, run `supabase/reset_workspace_state.sql` in the SQL editor after deploying the latest app build.

## Adding staff logins

Owners can create staff sign-ins directly from **Employees > Staff login accounts** (name, email, password, role). The app creates the login and saves the role using the owner's own signed-in session, so no service-role key is needed. Managers only see the employment records directory.

## Deploying to Vercel

The repository is ready for Vercel (framework preset auto-detected as Next.js, build command `npm run build`).

1. In the Vercel dashboard choose **Add New > Project** and import the `TheProsy/VICKEM` GitHub repository.
2. Add these Environment Variables (Production and Preview):

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase publishable/anon key |
   | `NEXT_PUBLIC_SITE_URL` | your production URL, e.g. `https://vickem.vercel.app` |
   | `SUPABASE_SERVICE_ROLE_KEY` | optional; only used by the legacy account-activation fallback |

3. Click **Deploy**. Every push to `main` redeploys automatically.

Or deploy from the CLI:

```bash
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add NEXT_PUBLIC_SITE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel --prod
```

`vercel.json` pins the serverless region to `lhr1` (London, closest to Nigeria) and the Next.js framework preset. Remember to add the Vercel production URL (and any custom domain) to the Supabase Auth redirect URLs so sign-in works.

## Assumptions used in this foundation

These defaults are configurable in `farm_settings` and can be changed before launch:

- Currency: Nigerian Naira (NGN, symbol NGN)
- Egg sale units: tray and crate (individual eggs allowed as a unit)
- Live birds: sold per bird, with an optional weight note on the sale line
- Payment methods: cash, bank transfer, POS, other
- Poultry houses: 2-3 (the schema supports any number)
- Internet: sometimes unreliable; offline queue covers daily records only
- Public product prices are hidden until the owner enables `show_price`

## Scope guardrails

Release 1 is the essential platform described in the PRD. Advanced batch profitability, feed conversion ratio, customer self-service ordering, automated report generation and multi-farm support are intentionally deferred.
