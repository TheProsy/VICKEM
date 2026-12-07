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
