# VICFARM Implementation-Ready Development Task Backlog

## Legend
- **ID**: Unique task identifier (e.g., T-0101).
- **Priority**: High (H) / Medium (M) / Low (L) — aligned with PRD Release 1 essential vs Release 2 advanced.
- **Phase**: Corresponds to PRD Development Roadmap stages (1–6).
- **Depends On**: Task IDs that must be completed first.
- **Acceptance Criteria**: Concrete, testable conditions; many map to the PRD "Testing and acceptance criteria" table.

---

## PHASE 1: Brand & Design Foundation (Stage 1 — Branding and website)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0101 | Create VICFARM brand identity (logo, colour palette, typography) | H | 1 | – | Logo delivered in vector (.svg) and two colour variants; palette tokens defined in CSS variables; typography (Fraunces + Manrope) loaded via Google Fonts; color tokens match design system HEX values. |
| T-0102 | Define design system documentation (spacing, radius, shadows, components) | H | 1 | T-0101 | Design system markdown (tokens, component specs) committed; all UI components in the spec have corresponding coded examples in Storybook or Figma file. |
| T-0103 | Set up Next.js + TypeScript project with Tailwind CSS + shadcn/ui | H | 1 | T-0101 | New `vicfarm` Next.js app (app router) initialized; `tailwind.config.js` with theme extending fontFamily, colors, spacing; `tsconfig.json` configured; shadcn/ui components installed and baseline Button, Input, Card, Table components functional. |

---

## PHASE 2: Public Website (Stage 1 — Branding and website)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0201 | Implement Home page (hero, about, products grid, contact section) | H | 2 | T-0103 | Home page at `/`; hero with headline "Fresh Eggs. Quality Poultry. Trusted Farm Products." and two CTA buttons; products grid with at least 3 product cards (eggs, broilers, noilers); contact form with honeypot + Turnstile; footer with social links and navigation. |
| T-0202 | Implement Product Catalogue list & detail pages | H | 2 | T-0103 | `/products` route with filter by poultry type; product detail page at `/products/[slug]` with image carousel, description, availability badge, enquiry form pre-filled with product data. |
| T-0203 | Implement Order/Enquiry flow (form submission, WhatsApp link, status tracking) | H | 2 | T-0201, T-0202 | Enquiry form submits; success toast "Enquiry received, we'll contact you on WhatsApp"; enquiry appears in private dashboard under "Orders Inbox" with status "New"; status can be changed to "Contacted"/"Confirmed". |
| T-0204 | Implement About Us, Our Farm, Gallery, Contact pages (static + form) | M | 2 | T-0103 | Pages at `/about`, `/farm`, `/gallery`, `/contact`; gallery with image lightbox; contact form with honeypot + reCAPTCHA v3; success message "Message sent, we'll reply within 24h". |
| T-0205 | Implement SEO metadata (title, description) per page; Open Graph tags | M | 2 | T-0103 | Each page has `next/head` meta tags; product pages have dynamic og:image; Twitter card summary large image. |

---

## PHASE 3: Supabase Project & Core Enums (Stage 2 — Backend and authentication)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0301 | Create Supabase project; enable Auth (email/phone); configure email templates | H | 3 | – | Supabase project created; Auth settings: email magic links enabled; confirmation email template styled; phone OTP optional. |
| T-0302 | Apply migration `0001_initial_schema.sql`; verify tables created | H | 3 | T-0301 | All tables from schema exist in Supabase Data Studio; row counts visible; no syntax errors. |
| T-0303 | Create `has_permission(p_key text)` security definer function | H | 3 | T-0302 | Function compiles; test `SELECT public.has_permission('dashboard.view')` as authenticated user returns true for owner/manager/attendant based on role. |
| T-0304 | Apply RLS policies for core tables (profiles, farm_settings, products, sales, eggs) using the function | H | 3 | T-0303 | In Supabase, `SELECT` on `products` works for anon (public_visible=true); `SELECT` on `sales` requires auth; `INSERT` on `sales` blocked directly (must use RPC). |
| T-0304 | Create RPC function `handle_new_user()` (trigger on auth sign-up) | H | 3 | T-0303 | After first user signs up, a profile row appears in `profiles` table with role='owner' if first user, else 'attendant'. Test by creating two auth users; verify roles. |
| T-0305 | Create RPC `generate_batch_code()` returning `BATCH-VIC-###` format | M | 3 | T-0302 | RPC called on batch creation returns next batch code; integrates with `poultry_batches.batch_code` trigger. |
| T-0306 | Create RPC `record_mortality(p_batch_id, p_date, p_quantity, p_reason)` | H | 3 | T-0303, T-0304 | RPC inserts `mortality_records`, creates linked `flock_movement` (type mortality, negative qty), updates `poultry_batches.current_quantity`; returns new record id and new batch population. Test: register 350 layers, record 5 deaths → live population 345. |
| T-0307 | Create RPC `record_egg_production(p_date, p_house_id, p_batch_id, p_total, p_broken, p_dirty, p_rejected)` | H | 3 | T-0303 | Inserts `egg_production`; auto-calculates `good_eggs`; inserts `egg_stock_movements` type=production qty=good_eggs; returns good egg count and updated egg stock available. |
| T-0308 | Create RPC `record_feed_issue(p_product_id, p_quantity_kg, p_batch_id, p_reason)` | H | 3 | T-0303, T-0307 | Validates `inventory_items.current_quantity - quantity >= 0`; if OK, deducts from stock, inserts `inventory_movement` type=issue, inserts `feed_issues` row; returns success/failure with reason. Test: issue 2 feed bags → stock decreases by 2. |
| T-0309 | Create RPC `record_sale(p_customer_id, p_items_json, p_discount, p_amount_paid, p_method)` | H | 3 | T-0303, T-0307, T-0306 | Complex: validates stock (eggs or birds), inserts `sales`+`sale_items`+`payments`+`receipt`; returns sale number, total, balance, and stock deductions; ensures amount_paid <= total. |
| T-0309 | Create RPC `void_sale(p_sale_id, p_reason)` | H | 3 | T-0308 | Reverses stock deductions (egg stock + qty, batch population + birds); marks sale status='voided'; creates activity log with reason; returns void confirmation. |
| T-0310 | Create RPC `adjust_egg_stock(p_quantity, p_reason, p_profile_id)` | M | 3 | T-0307 | Inserts `egg_stock_movements` type=adjustment; validates new stock >= 0; returns new available count. |

---

## PHASE 4: Farm Manager — Core Modules (Stages 3–5)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0401 | Implement Dashboard stat cards (8 cards) and date filter component | H | 4 | T-0308, T-0309 | Dashboard at `/app/dashboard` renders 8 cards: Total Birds, Layers, Broilers, Noilers, Eggs Collected Today, Feed Available, Today's Sales, Today's Expenses; date filter (Today/This Week/This Month/Custom) updates all charts/tables. |
| T-0402 | Implement Flock list page with filters and add new batch form | H | 4 | T-0304, T-0305 | `/app/flocks` lists batches with type badge, current qty, status; "Add New Batch" modal opens form; validation: initial qty > 0, arrival date not future; on create, batch code BATCH-VIC-### auto-generated; new batch appears in list. |
| T-0403 | Implement Batch detail page (population, eggs, feed, health tabs) | H | 4 | T-0402, T-0306, T-0307 | `/app/flocks/[id]` shows overview cards (current population, age, mortality, feed consumed); tabs: Population (chart), Egg Production (list + record form), Feed (issues list), Health (vaccinations list); mortality count updates population. |
| T-0404 | Implement Egg Production list + new record form | H | 4 | T-0308, T-0403 | `/app/eggs` lists records with filters; "Record Egg Production" form auto-calculates good eggs and production rate %; on save, stock increases; test: record 900 eggs → egg stock increases by 870 (if good=870). |
| T-0405 | Implement Egg Stock page (available quantity, adjustments, history) | M | 4 | T-0404, T-0307 | `/app/eggs/stock` shows current saleable egg stock number; gauge; adjustment form (add/subtract with reason); history list of production records; test: adjust stock +10 → available increases by 10. |
| T-0406 | Feed Stock overview + purchases + issues pages | H | 4 | T-0308 | `/app/feed` tabs: Stock (available kg, minimum threshold, low-stock banner), Purchases (last 10, add form), Issues (last 10, add form). Test: purchase 10 feed bags → stock increases by 10 bags (or converted kg). |
| T-0407 | Health Records list + new record form (vaccination/medication/observation) | H | 4 | T-0306 | `/app/health` filters by type; form saves record; if vaccination + administered_date set, linked `vaccinations` row status=completed; test: record vaccination scheduled for today → status becomes completed. |
| T-0408 | Mortality Records list + new record form | H | 4 | T-0306 | `/app/mortality` form records death; on save, batch population decreases; test: register 350 layers, record 5 deaths → live population 345. |
| T-0408 | Inventory items list + adjust stock modal | M | 4 | T-0308 | `/app/inventory` lists items by category; adjust stock modal adds/subtracts quantity; validates non-negative; test: adjust feed stock +5 kg → current_quantity increases by 5. |
| T-0409 | New Sale / POS form (product selector, customer, payment, stock check) | H | 4 | T-0309, T-0401, T-0401 | `/app/sales/new` wizard: customer selector or new customer; product picker (eggs live bird); quantity in unit (tray/crate/bird); stock check warning if insufficient; on record, receipt generated; test: sell 100 eggs → egg stock reduces by 100 (or converted individual eggs). |
| T-0410 | Sale detail page (items, payments, void, receipt) | M | 4 | T-0409 | `/app/sales/[id]` shows items table, payments subtable; "Void Sale" button with confirmation; test: void sale → stock reversed, sale status=voided, activity log entry. |
| T-0411 | Orders Inbox (website enquiries) + convert to sale | M | 4 | T-0203 | `/app/orders` lists new enquiries; each with status badge; "Convert to Sale" pre-fills new sale form with enquiry data; test: convert enquiry → sale recorded with same customer/product/quantity. |
| T-0412 | Expenses list + add expense form | M | 4 | T-0308 | `/app/expenses` list with category filter; add form; test: add feed expense → expense reflected in financial summaries; unique constraint prevents double-counting same feed purchase. |
| T-0413 | Customer profile page (purchase history, outstanding balance, add payment) | M | 4 | T-0304 | `/app/customers/[id]` shows profile, purchase history table, outstanding balance; "Add Payment" quick form; test: add payment of ₦20,000 → balance reduces, payment record created. |
| T-0414 | Supplier profile page (purchase history, outstanding) | M | 4 | T-0304 | `/app/suppliers/[id]` similar to customer; test: view total purchases and outstanding. |
| T-0415 | Employees list + invite + role editor | M | 4 | T-0304, T-0310 | `/app/employees` lists staff with role badge; "Invite Employee" opens modal (email sent via Supabase Auth); role editor with checkboxes per permission key; test: invite new attendant, login with temp password, verify role defaults to attendant. |
| T-0415 | Roles & Permissions matrix editor (owner customisation) | M | 4 | T-0303, T-0415 | `/app/employees/roles` matrix; owner can grant/revoke any permission; changes instantly update RLS (via `has_permission` function); test: owner grants attendant `sales.record` permission → attendant can record sales. |

---

## PHASE 5: Reports, Settings & Polish (Stages 5–6)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0501 | Flock Report (total live birds, breakdown by type, active batches, mortality rate) | M | 5 | T-0402, T-0408 | `/app/reports/flock` renders summary cards; test: with 3 batches (350 layers, 200 broilers, 150 noilers, mortality 5+3=8) → total live = 350+200+150-8 = 692; mortality rate displayed. |
| T-0502 | Batch Profitability Report (revenue, expenses, net profit) | M | 5 | T-0409, T-0412, T-0410 | `/app/reports/batch-profitability` selects a batch; shows total sales revenue (from sale_items), total expenses (feed, medication, other), net profit, ROI %. |
| T-0503 | Customer Balance Report (outstanding, aging 30/60/90+) | M | 5 | T-0413 | `/app/reports/customer-balance` lists customers with >0 outstanding; columns: name, outstanding, days overdue (computed from sale date). |
| T-0504 | Supplier Balance Report | M | 5 | T-0414 | `/app/reports/supplier-balance` shows total purchases and outstanding per supplier. |
| T-0505 | Task Templates + Daily Tasks checklist (attendant home) | M | 5 | T-0310 | `/app/task-templates` list templates; `/app/today` shows checklist with checkboxes; on completing all 7 tasks, "Submit daily farm report" enabled; test: complete 7/7 tasks → report submitable. |
| T-0506 | Settings: Farm config (units, notifications, public content) | L | 5 | T-0304 | `/app/settings/farm` editable; test: change egg sale units from 30/30 to 25/30; test: toggle low stock alert off; test: update hero headline; changes persist. |
| T-0507 | Settings: Task Templates management | L | 5 | T-0505 | `/app/settings/tasks` add/edit templates; test: create new template "Evening Check" with 3 tasks; appears in attendant's today list. |
| T-0507 | Notifications system (low stock, vaccination due, missing report) | M | 5 | T-0310, T-0505 | Notifications appear in bell icon; test: set low stock threshold to 10 bags; when stock <=10, notification "Low feed stock" appears; test: mark read → is_read=true. |
| T-0508 | Activity Logs list + export | L | 5 | T-0409 | `/app/activity` lists recent actions; test: record a sale, view log entry with actor, action, module, reason; export CSV button downloads record. |
| T-0509 | PWA: service worker registration, offline caching of shell, IndexedDB queue for offline records | M | 6 | T-0401–T-0415 | App manifest generated; service worker caches app shell (HTML, CSS, JS); IndexedDB schema stores offline queue; test: disconnect internet, draft egg production record → saved locally; reconnect → sync completes and record appears in dashboard. |
| T-0509 | End-to-end PRD acceptance criteria test suite | H | 6 | All prior | Run the 11 test scenarios from PRD §11: 1) Register 350 layers → system records 350 birds. 2) Record 5 deaths → live population 345. 3) Record 900 eggs → history updated. 4) Record 20 broken eggs → saleable egg stock reduced accordingly. 5) Purchase 10 feed bags → feed stock increases by 10 bags. 6) Issue 2 feed bags → feed stock decreases by 2 bags. 7) Sell 100 eggs → egg stock reduces by 100. 8) Record a partial payment → outstanding balance calculated. 9) Generate a receipt → correct sales details appear. 10) Attendant opens financial reports → access denied (RLS). 11) Owner changes employee role → new permissions take effect (re-login or refresh). |

---

## PHASE 6: Bug Fixes, Polish & Launch (Post-Launch)

| ID | Title | Priority | Phase | Depends On | Acceptance Criteria |
|----|-------|----------|-------|------------|--------------------|
| T-0601 | Fix: Offline sync race condition (duplicate submissions) | M | 6 | T-0509 | Test: two offline egg production records with same data; on sync, only one record inserted; system flags possible duplicate for manager review rather than auto-merging. |
| T-0602 | Fix: RLS policy edge case (attendant views financial dashboard widgets hidden) | M | 6 | T-0304 | Test: attendant logs in; dashboard financial widgets (e.g., "Today's Expenses") are hidden or show "Access denied" text, not data. |
| T-0603 | Localization: support Nigerian Naira symbol₦ formatting across number fields | L | 6 | – | Number fields display `₦1,234.56` format; test with locale Na‑NG. |
| T-0604 | Performance: chart debounce, table virtual list if >50 rows | L | 6 | T-0401 | Line chart updates throttled to 100ms resize events; tables with >50 items show vertical scroll but no performance degradation. |
| T-0605 | Final security audit: verify no direct table inserts bypass RPC stock checks | H | 6 | T-0309 | Test: attempt direct `INSERT INTO sales` via Supabase API; should fail due to RLS or trigger constraint; only `RPC create_sale` succeeds. |
| T-0606 | Backup & restore plan documentation | L | 6 | – | Documented steps for daily Supabase database export; point-in-time recovery notes. |

---

## QUICK REFERENCE: PRD Acceptance Criteria Mapping

| PRD Test Scenario | Corresponding Task ID(s) |
|-------------------|------------------------|
| Register 350 layers | T-0306 (mortality test indirectly), T-0402 (batch creation) |
| Record 5 deaths | T-0306, T-0408 |
| Record 900 eggs | T-0404, T-0307 |
| Record 20 broken eggs | T-0404 (broken_eggs field) |
| Purchase 10 feed bags | T-0406 (feed purchase) |
| Issue 2 feed bags | T-0408 (feed issue) |
| Sell 100 eggs | T-0409 (sale + stock deduction) |
| Record a partial payment | T-0309 (sale with amount_paid < total) |
| Generate a receipt | T-0410 (receipt generation) |
| Attendant opens financial reports | RLS test (T-0304 policies) |
| Owner changes employee role | T-0415 (roles matrix) |
| Internet connection is lost | T-0509 (offline sync) |

---

## NOTES FOR DEVELOPERS

1. **RPC over direct SQL**: All stock‑changing operations (mortality, feed issue, sale, egg production) must go through the defined RPC functions. Direct table inserts bypass business‑rule triggers and can leave stock inconsistent.

2. **RLS enforcement**: The `has_permission(p_key text)` function is the single source of truth for row‑level security. Every new permission key added in §18.2 must have a corresponding policy written (or updated) in Supabase.

3. **Trigger vs RPC**: Some operations (e.g., flock movement on mortality) could be done via PostgreSQL triggers, but the PRD explicitly asks for RPCs to keep logic testable and atomic. Use triggers only for audit‑only columns (e.g., `updated_at`).

4. **UUID vs sequential IDs**: The schema uses `uuid` primary keys with `gen_random_uuid()`. Front‑end should not assume sequential numbering (e.g., `BATCH-VIC-001`) is auto‑generated by a trigger; the `generate_batch_code()` RPC handles that.

5. **Offline-first**: The IndexedDB offline queue (see T‑0509) is essential for the “poor network” requirement. Give every offline record a `source_uuid` (UUID) before queueing; the sync RPC uses this to prevent duplicates.

6. **Testing**: Use the PRD acceptance criteria as the definitive test list. Write Jest/Vitest unit tests for RPC logic and integration tests for the full flow (auth → record → stock update → report).

7. **Deployment**: After all migrations run (`supabase db push`), seed initial data (roles, permissions, farm_settings) via the SQL seed section or via the app onboarding flow. Then apply RLS policies (see migration §19 comments).

---
*Backlog generated from PRD v1.0, version 1.1 schema, and UI/UX specification. All tasks are prioritised for Release 1 (essential platform) first; Release 2 items marked Medium/Low can be sprint‑planned after launch.*