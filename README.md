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

After the first user signs up, the `handle_new_user` trigger creates their profile and makes the **first user the owner**. All later users default to `attendant` until the owner changes their role in Settings > Employees.

## Deploying to Vercel

The repository is ready for Vercel (framework preset auto-detected as Next.js, build command `npm run build`).

1. In the Vercel dashboard choose **Add New > Project** and import the `TheProsy/VICKEM` GitHub repository.
2. Add these Environment Variables (Production and Preview):

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase publishable/anon key |
   | `NEXT_PUBLIC_SITE_URL` | your production URL, e.g. `https://vickem.vercel.app` |

3. Click **Deploy**. Every push to `main` redeploys automatically.

Or deploy from the CLI:

```bash
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add NEXT_PUBLIC_SITE_URL production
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
