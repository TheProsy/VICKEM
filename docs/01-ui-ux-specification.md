# VICFARM UI/UX Specification

## 1. Project Overview

VICFARM is a digital platform consisting of a public marketing website and a private farm management dashboard. The system replaces paper notebooks with a digital record-keeping solution for a poultry farm managing layers, broilers and noilers. The platform must be usable by a farm owner who is not a software expert and by employees who have never used farm management software.

**Core Principles:**
- **Simple English:** Use everyday terms instead of technical jargon.
- **Large, clear buttons:** Important actions are easy to locate.
- **Short forms:** Only ask for necessary fields.
- **Automatic calculations:** Stock balances, production rates, outstanding payments are computed by the system.
- **Clear confirmation messages:** Positive feedback after every action.
- **Mobile-first design:** Staff record information while working around the farm.
- **Offline support:** Selected daily records queue locally when internet is unavailable.
- **PWA:** Installable web app on phones.

---

## 2. Design System

### 2.1 Brand & Visual Identity

- **Brand personality:** Established, warm, trustworthy, modern but not corporate.
- **Logo:** Wordmark "VICFARM" with a subtle leaf/egg motif; primary colour forest green.
- **Colour palette (semantic tokens):**

| Token | HEX | Usage |
|-------|-----|-------|
| forest-900 | #123524 | Primary headers, primary buttons |
| forest-700 | #1B5E3B | Secondary headers, links |
| leaf-500 | #2F8F5B | Accent, CTA secondary |
| harvest-500 | #C8871A | Optional accent, warning highlights |
| cream-50 | #FBF8F1 | Card backgrounds, form fields |
| sand-100 | #F1EADB | Section dividers, subtle backgrounds |
| charcoal-900 | #1F2420 | Navigation text, strong contrast |
| stone-500 | #6B746D | Secondary text, captions |
| sky-500 | #2563EB | Informational highlights |
| danger-500 | #B42318 | Error states, destructive actions |
| warning-500 | #B54708 | Warnings (low stock, missing reports) |
| success-500 | #067647 | Success messages, approved status |

- **Typography:**
  - **Display:** Fraunces (Google Font) – used for public headings, hero headline.
  - **UI body:** Manrope (Google Font) – used throughout dashboard and app.
  - **Sizes:** h1 40px, h2 32px, h3 24px, h4 20px, body 16px, small 14px, caption 12px.
  - **Line-height:** 1.5 for body, 1.2 for headings.
- **Spacing:** 4px base unit; container max-width 1200px (dashboard), 1440px (public pages).
- **Border radius:** sm 6px, md 10px, lg 16px, xl 24px, full (pills).
- **Shadows:** sm 0 2px 4px rgba(0,0,0,0.05), md 0 4px 12px rgba(0,0,0,0.08).
- **Dark mode:** Not required for MVP; light-only.

### 2.2 Components

#### Buttons

| Variant | Background | Text | Hover | Disabled |
|---------|------------|------|-------|----------|
| primary | forest-700 | white | forest-600 (darker) | opacity 0.5 |
| secondary | cream-50 | forest-900 | border forest-300 | opacity 0.5 |
| accent | harvest-500 | white | hover harvest-600 | opacity 0.5 |
| destructive | danger-500 | white | hover #9a1e16 | opacity 0.5 |
| outline | transparent | forest-700 | border forest-700 | opacity 0.5 |

- **Minimum hit area:** 44×44px.
- **Padding:** vertical 12px, horizontal 24px (primary), 16px 24px (secondary).
- **Radius:** full pill for primary, md for others.

#### Forms

- **Layout:** single-column on mobile; 2-column on desktop when field width permits.
- **Labels:** above input on mobile; left-aligned on desktop.
- **Input height:** 44px; padding horizontal 12px.
- **Validation:** Zod schemas on client; server-side via Supabase functions.
- **Error messages:** inline, red text, descriptive.
- **Success toast:** bottom-center, auto-dismiss after 3s.
- **Save bar:** sticky at bottom on mobile forms, "Save" primary button.

#### Tables

- **Responsive:** desktop – full horizontal table; mobile – card view per row.
- **Sorting:** click column header, icon indicates sort direction.
- **Selection:** row checkbox for bulk actions (select all).
- **Striped rows:** desktop only.

#### Cards

- **Padding:** 24px.
- **Background:** cream-50.
- **Radius:** md 10px.
- **Elevation:** md shadow.

#### Badges

- **Status badges:** Active (forest-500), Growing (leaf-500), Sold (harvest-500), Completed (sky-500), Archived (stone-500).
- **Size:** small, 24×24px with 4px padding.
- **Text:** uppercase, tracking wider.

#### Charts (Recharts)

- **Palette:** use brand colours forest, leaf, harvest for series.
- **Area chart:** egg production trend, feed consumption.
- **Bar chart:** mortality by month, sales by product.
- **Donut:** production percentage by poultry type.
- **Responsive:** width 100%, height auto; max-height 400px.

#### Modals & Drawers

- **Modal:** centred, backdrop opaque dim, radius md, close on overlay click or ESC.
- **Drawer:** left-side on desktop, slide-from-right on mobile; contains form or list.
- **Header:** title + close (×) button.
- **Foot:** primary action + cancel.

#### Empty States

- **Illustration:** custom icon (24px stroke), title, description, CTA button.
- **Microcopy examples:**
  - "No batches yet. Add your first flock to get started."
  - "No egg records for this period. Record production to see charts."

#### Skeletons

- Use Reach UI or custom CSS grid for loading placeholders.

#### Toasts & Snackbar

- **Toast:** bottom-center, auto 3s, supports action button ("Undo").
- **Snackbar:** top-center for inline notifications (e.g., "Sale recorded successfully").

### 2.3 Microcopy & Confirmation Messages

| Action | Confirmation Message |
|--------|----------------------|
| Egg production saved | "Egg production recorded successfully." |
| Feed stock updated | "Feed stock updated." |
| Sale recorded | "Sale recorded successfully." |
| Receipt generated | "Receipt generated." |
| Payment recorded | "Payment recorded." |
| Voided sale | "Sale voided. Stock reversed." |
| Password changed | "Your password has been updated." |
| Record corrected | "Record corrected. Activity logged." |
| Offline sync completed | "Record synced to server." |
| Offline sync failed | "Failed to sync. Check internet and try again." |

### 2.4 Motion & Interaction

- **Transition speed:** 150–200ms for most UI changes.
- **Reduced motion:** respect `prefers-reduced-motion` – simplify transitions, disable non-essential animations.
- **Hover states:** subtle scale 1.02 or background darken.
- **Focus ring:** 2px outline `forest-500` on focused elements; 44px target size.

---

## 3. Information Architecture & Navigation

### 3.1 Route Map

| Route | Title | Roles Allowed | Description |
|-------|-------|---------------|-------------|
| `/` | Home | anon | Public landing page |
| `/about` | About Us | anon | Farm story |
| `/products` | Products | anon | Product catalogue, filters |
| `/products/[slug]` | Product Detail | anon | Single product with enquiry form |
| `/farm` | Our Farm | anon | Facilities, poultry houses |
| `/gallery` | Gallery | anon | Images/videos |
| `/contact` | Contact Us | anon | Location + form |
| `/order` | Place Order | anon | Enquiry form (WhatsApp) |
| `/login` | Sign In | public | Supabase Auth |
| `/forgot-password` | Forgot Password | public | Reset link |
| `/reset-password` | Reset Password | public | New password |
| `/app` | App Shell | authenticated | Role-based redirect |
| `/app/dashboard` | Dashboard | owner, manager | Full business dashboard |
| `/app/today` | Today's Tasks | attendant | Daily records & checklist |
| `/app/flocks` | Flock Management | owner, manager | Browse batches |
| `/app/flocks/new` | New Batch | owner, manager | Register new batch |
| `/app/flocks/[id]` | Batch Detail | owner, manager | Batch overview, movements |
| `/app/eggs` | Egg Production | attendant, manager | Record & view production |
| `/app/eggs/stock` | Egg Stock | owner, manager | Stock level, adjustments |
| `/app/feed` | Feed Management | storekeeper, manager | Purchases, issues, stock |
| `/app/health` | Health & Medication | owner, manager, attendant | Records, vaccinations |
| `/app/mortality` | Mortality Records | owner, manager, attendant | Record deaths |
| `/app/inventory` | Inventory | storekeeper, manager | Items, movements |
| `/app/sales` | Sales & Orders | sales officer, manager | New sale, POS |
| `/app/sales/[id]` | Sale Detail | sales officer | Items, payments, receipt |
| `/app/orders` | Orders Inbox | sales officer | Website enquiries |
| `/app/expenses` | Expenses | owner, manager, attendant | Add/view expenses |
| `/app/customers` | Customers | owner, manager, sales | List, profiles |
| `/app/suppliers` | Suppliers | owner, manager, storekeeper | List, profiles |
| `/app/employees` | Employees & Roles | owner, manager | Invite, assign roles |
| `/app/reports` | Reports | owner, manager | Various analytics |
| `/app/settings` | Settings | owner | Farm config, units, notifications |
| `/app/activity` | Activity Logs | owner, manager | History of changes |
| `/app/notifications` | Notifications | owner, manager, attendant | Alerts, reminders |

### 3.2 Navigation

- **Desktop:** fixed sidebar (min-width 260px) with collapsible button; topbar with notifications, search, profile menu.
- **Mobile:** hamburger menu → full-screen drawer with role-specific items; bottom tab bar for quick actions (role-dependent).
- **Search:** global search (magnifying glass) available on app shell; filters data across modules.
- **Breadcrumb:** secondary navigation for deep pages (e.g., Flock Management → Batch Detail).

### 3.3 Role-Specific Home Screens

#### Owner Home (`/app/dashboard`)

- Full business dashboard (8 stat cards, 5 sections: Production, Health, Business, Stock, Activities).
- Quick-action floating buttons: Add New Batch, Record Egg Production, Record Mortality, Record Feed Usage, Record Sale, Add Expense.
- Notifications panel (low stock, vaccinations due, missing reports).
- Date filter: Today / This Week / This Month / Custom Range.
- Recent activities list (last 10 records).

#### Manager Home (`/app/dashboard`)

- Same dashboard as owner but with **limited** financial visibility (cannot see supplier balances, profit estimates).
- Can approve/reject pending expenses.
- Can customise permissions for staff.
- Same quick-action buttons (visible but some disabled based on permissions).

#### Attendant Home (`/app/today`)

- **Today's Farm Tasks** checklist (configured daily activities).
- Quick actions: Record Egg Production, Record Mortality, Record Feed Issue, Record Health Observation.
- Status: online/offline banner.
- Missing report indicator (red dot if any assigned task not submitted).
- Today's egg/mortality/feed summary (read-only, aggregated from own records).
- Link to full flock/egg/feed modules for detailed entry.

#### Storekeeper Home

- Feed stock overview (available, minimum, alerts).
- Inventory list with low-stock warnings.
- Quick actions: Record Feed Purchase, Issue Feed, Adjust Stock.
- Supplier list (view only).
- Recent stock movements.

#### Sales Home

- Sales today summary (total, paid, outstanding).
- New Sale quick form.
- Orders inbox (website enquiries).
- Customer balances (quick view).
- Recent receipts.

---

## 4. Public Website Screens

### 4.1 Home Page

- **Hero section:** large farm photograph (16:9), headline "Fresh Eggs. Quality Poultry. Trusted Farm Products.", two CTA buttons: "View Products" and "Contact Us".
- **About VICFARM:** 2-3 sentence intro, mission statement.
- **Our Products:** grid of product cards (eggs, broilers, noilers). Each card: image, name, short description, availability badge, "Enquire" button.
- **Why Choose VICFARM:** 3-5 bullet points confirmed by owner (e.g., "Fresh daily", "Family-run since 1998", "Wholesome feed").
- **Inside Our Farm:** carousel of 4-6 actual farm photographs.
- **Contact section:** location map (Google Maps embed), phone, email, contact form.
- **Footer:** business name, tagline, address, phone, email, WhatsApp shortcut icon, social media links (Instagram, Facebook), navigation links, copyright.

**Interactions:**
- CTA buttons scroll to respective sections.
- Product cards hover: lift effect, overlay "Enquire".
- Contact form: honeypot spam protection, success toast on submit, error on validation failure.
- Map: click to expand, directions link.

### 4.2 Product Catalogue

- **List view:** filtered by poultry type (layers, broilers, noilers), availability status (in stock, out of stock).
- **Grid view:** 3-column on desktop, 1-column on mobile.
- **Product card:** image, name, unit (tray/crate/bird), price (if shown), "Enquire" badge.
- **Filters:** poultry type, price range, availability.
- **Sort:** alphabetical, price low-high, popularity.

### 4.3 Product Detail Page

- **Header:** product name, back arrow.
- **Main image:** hero; thumbnail carousel below.
- **Details:** description, availability status, price (toggle show/hide), unit of sale.
- **Enquiry form:** product pre-filled, fields: name, phone, quantity needed, delivery location/collection, message, WhatsApp opt-in.
- **Submit:** shows "Thank you" toast; form data sent to private dashboard; WhatsApp link opens.
- **Related products:** 2-3 suggestions at bottom.

### 4.4 Order/Enquiry Flow

- Customer submits enquiry → toast "Enquiry received, we'll contact you on WhatsApp".
- Enquiry appears in private dashboard under "Orders Inbox" with status "New".
- Staff can change status: "Contacted", "Confirmed", "Fulfilled", "Cancelled".
- Each status change logs activity.

### 4.5 About Us Page

- Farm story, objectives, background, team photos, milestones timeline.

### 4.6 Our Farm Page

- Photographs of poultry houses, equipment, farming practices.
- Optional: short video tour.

### 4.7 Gallery Page

- Grid of images/videos with filter tags: "Farm life", "Products", "Events".
- Lightbox modal for image detail.
- Optional: user can submit photos (pending).

### 4.8 Contact Form (standalone)

- Fields: name, phone, email (optional), subject, message.
- honeypot field (hidden, if filled → reject).
- reCAPTCHA v3 (invisible) or Turnstile widget.
- Success: data saved, toast "Message sent, we'll reply within 24h".
- Error: validate each field, show inline errors.

---

## 5. Farm Manager Screens (Detailed)

### 5.1 Dashboard

**Stat Cards (top row, left to right):**
- Total Birds (large number, subtitle "Live birds", trend arrow if change from yesterday).
- Total Layers (same format).
- Total Broilers.
- Total Noilers.
- Eggs Collected Today (number, icon).
- Feed Available (quantity + "bags" or "kg" badge, low-stock warning if below minimum).
- Today's Sales (₦ amount, transaction count).
- Today's Expenses (₦ amount).

Below cards: **Tabs** switch between sections: Production, Health, Business, Stock, Activities.

**Production Section:**
- **Egg production chart:** area chart, date range selector (Today/This Week/This Month/Custom).
- **Daily production history:** table with Date, Poultry House, Batch, Total Collected, Good, Broken, Dirty, Rejected, Production Rate %.
- **Broken eggs count** and **Production percentage** for layers (computed: Good / Live Layers × 100).
- **Production per poultry house** and **per batch** expandable sections.

**Health Section:**
- **Mortality trends:** line chart deaths per day/week.
- **Vaccination due list:** table Vaccine, Batch, Scheduled Date, Status (Overdue/Upcoming), Responsible.
- **Medication schedule:** pending treatments.
- **Health alerts:** red banner if high mortality or missing vaccination.

**Business Section:**
- **Sales and expenses summary:** today, this week, this month.
- **Outstanding customer payments:** list with customer name, amount owed, days overdue.
- **Recent transactions:** table with date, type, amount, status.

**Stock Section:**
- **Feed stock:** available quantity, minimum threshold, alert if low.
- **Medication stock:** similar.
- **Low-stock warnings** banner.

**Activities Section:**
- **Latest records entered by employees:** list with name, action, time.
- **Recent sales:** last 5 sales with customer, product, amount.
- **Recent stock movements:** last 5 feed/egg adjustments.
- **Important changes made to records:** link to activity log.

**Date Filter:**
- Preset buttons: Today, This Week, This Month, Custom Range (date picker popover).
- All charts and tables update accordingly.

**Quick-Action Floating Buttons (bottom-right):**
- Add New Batch → modal/form.
- Record Egg Production → opens daily egg record form.
- Record Mortality → opens mortality form.
- Record Feed Usage → opens feed issue form.
- Record Sale → opens POS-like sale form.
- Add Expense → opens expense form.

### 5.2 Flock Management

#### Flock List Page (`/app/flocks`)

- **Filters:** poultry type (layer/broiler/noiler), status (active, growing, sold, completed, archived), poultry house, date range.
- **Table:** Batch ID, Batch Name, Type, Breed, Initial Qty, Arrival Date, Current Qty, Status, Poultry House, Actions (View, Edit).
- **Bulk actions:** archive selected, change status.
- **Empty state:** "No batches yet. Add your first flock."

#### New Batch Form (`/app/flocks/new`)

**Sections:**
1. **Basic Info**
   - Batch Name (text).
   - Bird Type: Layer / Broiler / Noiler (radio).
   - Breed/Strain (text, optional).
   - Arrival Date (date picker).
2. **Quantity & Cost**
   - Initial Quantity (number, >0).
   - Unit Purchase Cost (₦, decimal, optional).
   - Poultry House (select from list).
3. **Supplier (optional)**
   - Supplier Name (text).
   - Contact Phone (text).
4. **Notes** (textarea).

**Actions:** "Create Batch" (primary), "Cancel".

**Validation:** initial quantity > 0; arrival date not future; if breeder, show breed field.

#### Batch Detail Page (`/app/flocks/[id]`)

- **Header:** batch code (auto BATCH-VIC-###), batch name, type badge.
- **Overview cards:**
  - Current Population (number, trend vs initial).
  - Bird Age (days since arrival + age at arrival).
  - Total Mortality (count, rate %).
  - Birds Sold (count).
  - Feed Consumed (kg, from inventory_movements).
- **Tabs:**
  1. **Population** – chart of current qty over time; add manual adjustment.
  2. **Egg Production** – if layer batch, show linked egg production records; button "Record Production".
  3. **Feed** – feed issues for this batch; total consumed; add issue.
  4. **Health** – linked health records/vaccinations; add record.
  5. **Mortality** – mortality events for this batch; add record.
  6. **Sales** – birds sold from this batch; list with date, quantity, price, buyer.
  7. **Activity Log** – records affecting this batch.
- **Transfer Birds button:** modal to transfer portion of batch to another poultry house; old house out, new house in; records two flock_movements (transfer_out, transfer_in); updates batch.house_id if full transfer.

**Population Calculation:**
- `current_quantity = initial_quantity + sum(signed flock_movements.quantity)`.
- Trigger validates never negative; display warning if near zero.

### 5.3 Egg Production

#### Egg Production List (`/app/eggs`)

- **Filters:** date range, poultry house, layer batch, good/broken/dirty/rejected.
- **Table:** Date, Poultry House, Batch, Total Collected, Good Eggs, Broken Eggs, Dirty Eggs, Rejected Eggs, Production Rate %, Recorded By, Actions (View, Edit).
- **Bulk action:** delete selected (with confirmation, logs reversal).
- **Empty state:** "No records for this period. Record production to get started."

#### New Egg Record Form (`/app/eggs/new`)

**Fields (auto-populated where possible):**
- Production Date (default today, date picker).
- Poultry House (select).
- Layer Batch (select, filtered by type layer).
- Total Eggs Collected (number, ≥0).
- Broken Eggs (number, ≥0, ≤ total).
- Dirty Eggs (number, ≥0, total - broken - dirty - rejected ≥0).
- Rejected Eggs (number, ≥0, same constraint).
- Recorded By (default current user, non-editable).
- Notes (textarea, optional).

**Auto-calculation:** as user types, **Good Eggs** = Total - Broken - Dirty - Rejected (displayed read-only). Production Rate % = (Good / Live Layers) × 100 (live layers from current batch population).

**Actions:** "Save Record" (primary), "Cancel".

**Validation:** total >= sum of categories; each category ≥ 0; if batch not layer, show warning but allow entry (for other poultry types).

**Success:** toast "Egg production recorded successfully." System:
1. Inserts row into `egg_production`.
2. Triggers `egg_stock_movements` insert: type = `production`, quantity = good_eggs (saleable), reference_type = `egg_production`, reference_id = new id.
3. Updates `inventory_items` current_quantity if feed-related? No, egg stock separate.

#### Egg Stock Page (`/app/eggs/stock`)

- **Available Saleable Eggs:** number, visual gauge.
- **Today's Production:** total good eggs collected today.
- **History:** list of recent production records with good egg quantity.
- **Adjustment:** form to add/subtract stock with reason (e.g., "Wastage", "Manual correction").
- **Constraint:** adjustment cannot make stock negative; trigger validates.
- **Export:** button to download CSV of egg production history.

### 5.4 Feed Management

#### Feed Stock Overview (`/app/feed`)

- **Available Feed:** quantity + unit (bags/kg); minimum threshold setting.
- **Low Stock Alert:** red banner if current ≤ minimum.
- **Recent Purchases:** table last 10 feed purchases.
- **Recent Issues:** table last 10 feed issues.

#### New Feed Purchase (`/app/feed/purchases/new`)

**Fields:**
- Feed Name (select from `feed_products` or create new).
- Feed Type (starter, grower, finisher, layer_mash, other – dropdown).
- Quantity Purchased (number, >0).
- Unit (bag, kg – dropdown; if bag, also ask bag size in kg for conversion).
- Cost Per Unit (₦, decimal).
- Total Cost (auto: quantity × cost, displayed read-only).
- Supplier (select from suppliers list, or "New Supplier").
- Purchase Date (default today).
- Allocation: Poultry House (select), Batch (select, optional).
- Payment Status (paid, partial, unpaid – dropdown).
- Payment Method (cash, bank transfer, pos).
- Attach Receipt (file upload).

**Actions:** "Record Purchase" (primary), "Cancel".

**Process on save:**
1. Insert row into `feed_purchases`.
2. If new `feed_product`, create row; else reference existing.
3. Insert into `inventory_movements`: type = `purchase`, quantity = purchased qty (converted to kg), reference_type = `feed_purchase`, reference_id = new id.
4. Insert into `expenses`: category = `feed`, amount = total_cost, expense_ref = purchase_ref, source = `feed_purchase`, source_id = new id (unique constraint prevents double expense).
5. Update `inventory_items` current_quantity (add purchased amount).

**Validation:** total_cost = quantity × cost_per_unit (allow decimal rounding); if new supplier, require name and contact.

#### Feed Issue (`/app/feed/issues/new`)

**Fields:**
- Feed Type (from feed_products).
- Quantity Issued (number, >0, in kg; auto-convert from bags if needed).
- Receiving Batch (select, optional; if null, issue to all active batches or ask).
- Receiving Poultry House (select).
- Issued By (default current user).
- Reason (dropdown: "Morning feed", "Growth supplement", "Wastage", "Other").
- Notes (textarea).

**Process on save:**
1. Insert `feed_issues` row.
2. Insert `inventory_movements`: type = `issue`, quantity = -issued_qty (negative), reference_type = `feed_issue`, reference_id = new id.
3. Validate `inventory_items.current_quantity + (-issued_qty) >= 0`; if not, raise error "Insufficient feed stock".
4. Update `inventory_items.current_quantity` -= issued_qty.

**Validation:** issued qty > 0; if batch selected, must be active; cost not required.

**Success:** toast "Feed issued successfully."

### 5.5 Health & Medication

#### Health Records List (`/app/health`)

- **Filters:** date range, batch, record type (vaccination, medication, observation, health_check, vet_visit).
- **Table:** Date, Batch, Type, Title/Description (truncated), Cost (₦, optional), Vet Name, Next Due Date, Recorded By, Actions.

#### New Health Record Form (`/app/health/new`)

**Sections:**
1. **Basic Info**
   - Record Type (dropdown: Vaccination, Medication, Observation, Health Check, Veterinary Visit).
   - Poultry Batch (select, required for vaccination/medication; optional for others).
   - Poultry House (select, optional).
   - Title (short description, e.g., "Newcastle vaccination").
   - Description (textarea, detailed notes).

2. **For Vaccinations**
   - Vaccine Name (text).
   - Scheduled Date (date).
   - Actual Administration Date (date, optional).
   - Quantity Administered (number, optional).
   - Person Responsible (profile, default current user).
   - Veterinary Instructions (textarea).
   - Next Scheduled Date (date, optional).

3. **For Medication**
   - Medication Name (text).
   - Dosage (text, e.g., "5ml per 10L water").
   - Cost (₦, decimal, optional).
   - Vet Name (text, optional).

4. **Common**
   - Observations (textarea).
   - Notes (textarea).

**Actions:** "Save Record" (primary), "Cancel".

**Process on save:**
1. Insert `health_records` row.
2. If record type = vaccination and administered_date set, insert/update `vaccinations` row (status = completed, next_due_date).
3. If cost > 0, optionally create expense record (category medication, source health_record) – but unique constraint; better to let owner decide via expense form.

**Validation:** if record_type = vaccination, vaccine_name required; scheduled_date must be future or past; if administered_date set, must be >= scheduled_date.

**Success:** toast "Health record saved."

#### Vaccination Reminders View

- Special page or dashboard widget showing upcoming and overdue vaccinations.
- Computed view `v_upcoming_vaccinations` joining `vaccinations` and `profiles`.

### 5.6 Mortality Records

#### Mortality List (`/app/mortality`)

- **Filters:** date range, poultry type, batch, house.
- **Table:** Date, Poultry Type, Batch, Quantity Died, Suspected Reason, Observations, Reported By, Actions.
- **Mortality Rate summary:** total deaths / opening birds × 100 for selected period.

#### New Mortality Record Form (`/app/mortality/new`)

**Fields:**
- Date (default today).
- Poultry Type (layer/broiler/noiler).
- Batch (select active batch of that type).
- Quantity Died (number, >0).
- Suspected Reason (text, optional).
- Observations (textarea, optional).
- Reported By (default current user).

**Process on save:**
1. Insert `mortality_records` row.
2. Trigger creates `flock_movements` row: type = `mortality`, quantity = -quantity_died (negative), reference_type = `mortality_record`, reference_id = new id, house_id = batch.house_id.
3. Validate `poultry_batches.current_quantity + (-quantity_died) >= 0`; if not, error.
4. Update `poultry_batches.current_quantity` -= quantity_died.

**Validation:** quantity_died > 0; must select active batch; if reason unknown, leave blank.

**Success:** toast "Mortality recorded. X birds removed from batch."

### 5.7 Inventory Management

#### Inventory List (`/app/inventory`)

- **Categories:** Feed, Medication, Equipment, Cleaning, Packaging, Other.
- **Table per category:** Item Name, Category, Unit, Current Qty, Minimum Stock, Purchase Price, Supplier, Location, Last Movement, Actions (Adjust Stock, View History).

#### Adjust Stock Modal

- Select item.
- Adjustment Type: Add / Subtract.
- Quantity (in unit).
- Reason (dropdown: "Wastage", "New stock received", "Theft", "Manual correction", "Usage").
- Reference (sale_id, purchase_id, or free text).
- Save.

**Validation:** new qty >= 0; if subtract, current - adjustment >= 0.

### 5.8 Sales & Orders

#### New Sale / POS (`/app/sales/new`)

**Layout:** wizard-like steps or single form with sections.

**Section 1: Customer**
- Search existing customer or "New Customer".
- If new: name, phone, address, customer_type (individual/retailer/wholesaler), notes.

**Section 2: Product & Quantity**
- Product selector: dropdown of `products` (filter by product_type: eggs, live_bird).
- If product is eggs: select packaging unit (tray/crate) from `egg_units` config, or enter custom unit; quantity in that unit.
  - System converts to individual eggs for stock check.
- If product is live bird: select batch from active batches of that poultry_type; quantity in birds.
  - System checks available live population.
- Unit Price (₦, auto from product price or manual).
- Discount (₦ or %, optional).

**Section 3: Payment**
- Payment Method: cash, bank transfer, pos.
- Amount Paid (₦, default 0).
- Balance (auto: total - paid).
- Reference/Receipt number (optional).

**Section 4: Summary**
- Subtotal, Discount, Total, Amount Paid, Balance, Payment Status (Paid/Partial/Unpaid).
- Stock check warnings (eggs: "Insufficient egg stock"; birds: "Not enough live birds in batch").

**Actions:** "Record Sale" (primary). On click:
1. Validate stock (egg stock or batch population).
2. Insert `sales` row with sale_number auto, subtotal, discount, total_amount, payment_status, recorded_by.
3. Insert `sale_items` rows (one per product) with quantity, unit_price, line_total, batch_id (for birds), product_id.
4. Stock deduction triggers:
   - If eggs: insert `egg_stock_movements` type = `sale`, quantity = -individual_eggs_sold (negative), reference_type = `sale_item`, reference_id = new sale_item id.
   - If live birds: insert `flock_movements` type = `sale`, quantity = -birds_sold (negative), reference_type = `sale`, reference_id = new sale id, batch_id = selected batch id; also update `poultry_batches.current_quantity` -= birds_sold.
5. Insert `payment` row if amount_paid > 0: sale_id, amount, method, payment_date = today, received_by.
6. Insert `receipt` row: receipt_number auto, sale_id, issued_by, issued_at, snapshot jsonb (customer, products, amounts), pdf_path (generated later), shared_whatsapp_at false.
7. Update `sales.amount_paid` = sum of payments; update `payment_status`.

**Validation:**
- Egg stock check: `egg_stock_available + good_eggs_from_production_today >= individual_eggs_sold`.
- Bird population check: `batch.current_quantity >= birds_sold`.
- Payment: amount_paid <= total; if overpayment, error.

**Success toasts:** "Sale recorded successfully.", "Receipt generated.", "Stock updated.", "Customer balance updated."

**Receipt preview:** modal showing printable layout with VICFARM logo, business details, receipt number, date, customer info, items table (product, qty, unit price, total), payments table, balance, disclaimer.

#### Sale Detail Page (`/app/sales/[id]`)

- Header: sale number, date, customer, status.
- Items subtable: product, description, qty, unit, price, line total.
- Payments subtable: date, method, amount, reference.
- Buttons: "Void Sale" (red, with confirmation), "Generate Receipt Again", "Print Receipt".
- **Void Sale** action:
  - Sets sale status to `voided`.
  - Reverses stock deductions (egg stock +individual, batch population +birds).
  - Reverses payments (maybe keep records, but mark voided).
  - Creates activity log entry with reason "Voided: [reason]".
  - Toast "Sale voided. Stock reversed."

#### Orders Inbox (`/app/orders`)

- List of website enquiries with status: New, Contacted, Confirmed, Fulfilled, Cancelled.
- Each row: product, quantity, customer name, phone, date, status badge.
- Bulk actions: change status, convert to sale.
- Convert to sale: pre-fills new sale form with enquiry data.

### 5.9 Expenses

#### Expenses List (`/app/expenses`)

- **Filters:** date range, category, related batch, payment status.
- **Table:** Expense Ref, Category, Description, Amount, Date, Payment Method, Supplier/Recipient, Related Batch, Receipt, Recorded By, Actions (View, Edit, Delete).
- **Total spent** summary (today/week/month).

#### New Expense Form (`/app/expenses/new`)

**Fields:**
- Category (dropdown: feed, medication, bird_purchase, transport, staff, electricity, water, repairs, packaging, other).
- Description (text).
- Amount (₦, >0).
- Date (default today).
- Payment Method (cash, bank transfer, pos, other).
- Supplier or Recipient (text).
- Related Batch (select from active batches, optional).
- Receipt Upload (file).
- Notes (textarea).

**Process on save:**
1. Insert `expenses` row.
2. If expense category = `feed` and purchase already exists (source = feed_purchase, source_id unique), skip duplicate expense creation; else insert.
3. If payment method not cash, may create payment record linked to sale? Not required; just expense.

**Validation:** amount > 0; if category feed, ensure not already recorded as expense for same purchase (unique constraint on (category, source, source_id) where source='feed_purchase').

**Success:** toast "Expense recorded."

### 5.10 Customers

#### Customer List (`/app/customers`)

- **Filters:** customer type, outstanding balance >0, date joined.
- **Table:** Customer Name, Phone, Email, Type, Total Purchases (₦), Amount Paid (₦), Outstanding (₦), Joined Date, Actions.
- **Search:** by name or phone.

#### Customer Detail/Profile (`/app/customers/[id]`)

- **Header:** name, phone, type badge.
- **Sections:**
  1. **Profile:** address, alternate phone, notes.
  2. **Purchase History:** table of sales linked to this customer; columns: date, sale ref, product, qty, total, payment status.
  3. **Outstanding Balance:** current amount unpaid, list of unpaid sales.
  4. **Payment History:** list of payments received.
  5. **Actions:** Add Payment (quick form), Edit Profile, Delete (soft, with confirmation).

**Add Payment Quick Form:**
- Amount (₦), payment method, reference, notes.
- On save: inserts `payments` row, updates sale amount_paid and balance, activity log.

### 5.11 Suppliers

#### Supplier List (`/app/suppliers`)

- **Table:** Supplier Name, Contact, Products Supplied, Total Purchases (₦), Outstanding Payments (₦), Status (Active/Inactive), Actions.

#### Supplier Detail (`/app/suppliers/[id]`)

- Similar profile to customers; purchase history table; contact options.

### 5.12 Employees & Roles

#### Employee List (`/app/employees`)

- **Table:** Name, Role (badge), Status (Active/Inactive), Hired Date, Last Login, Records Submitted (count), Actions (Edit, Reset Password, Deactivate).

#### New Employee / Invite (`/app/employees/new`)

**Fields:**
- Full Name (text).
- Email (text, used for Supabase Auth invitation).
- Phone (text).
- Role (dropdown: owner, manager, attendant, storekeeper, sales; default attendant).
- Job Title (text, optional).
- Hire Date (date).
- Initial Permissions: toggle per permission key (or use role preset, editable).

**Process:** 
1. Creates profile row.
2. Sends Supabase auth invitation email (magic link).
3. On first login, user sets password; role default applies.
4. Owner can later override permissions via Roles & Permissions matrix.

#### Roles & Permissions Matrix (`/app/employees/roles`)

- **Permission keys** (list, match RLS policies):
  - `dashboard.view`, `dashboard.view_financials`, `flock.manage`, `flock.view`, `eggs.record`, `eggs.view`, `feed.issue`, `feed.view`, `health.record`, `health.view`, `mortality.record`, `mortality.view`, `inventory.manage`, `inventory.view`, `sales.record`, `sales.view`, `customers.manage`, `customers.view`, `suppliers.view`, `expenses.manage`, `expenses.view`, `employees.manage`, `roles.manage`, `reports.view`, `reports.financial`, `settings.manage`, `orders.view`, `notifications.view`, `activity_logs.view`.

- **Role matrix table:** check-boxes per key per role (owner=all true, manager=most true except roles.manage, attendant=limited true, storekeeper=feed/inventory, sales=sales/orders/customers).

- **Override:** owner can grant/revoke any permission for any user (bypasses role).

**Validation:** changes save; RLS policies re-evaluated immediately.

### 5.13 Reports

#### Report Builder (high-level description, not full UI)

- **Select Report Type:** Flock, Batch, Egg Production, Egg Sales, Feed, Mortality, Health, Inventory, Sales, Expenses, Customer Balances, Supplier Balances, Batch Profitability.
- **Filters:** date range, batch, poultry type, poultry house, customer, supplier.
- **Date presets:** Today, This Week, This Month, Custom Range.
- **Output:** preview on-screen, export PDF, export Excel.
- **Examples:**
  - **Flock Report:** total live birds, breakdown by type, active batches, mortality rate this month.
  - **Batch Profitability:** for selected batch: total sales revenue, total expenses (feed, medication, other), net profit, ROI.
  - **Customer Balance:** list customers with outstanding, aging (30/60/90+ days).

**Access:** owner + manager (manager may have restricted financial reports).

### 5.14 Settings

#### Farm Configuration (`/app/settings/farm`)

- Farm name, tagline, logo upload, hero image upload.
- Contact: phone, alt phone, email, WhatsApp number.
- Address: street, city, state, country (default Nigeria).
- Currency symbol (default NGN, ₦) – configurable.
- Timezone (Africa/Lagos).
- Egg sale units: configure `egg_units` (add/edit tray/crate with eggs_per_unit).
- Live bird sale basis: per bird or by weight (kg) – default per bird.
- Low feed threshold (number, default 20% of current).
- Notifications: enable/disable low stock, vaccination due, missing daily reports.

#### Task Templates (`/app/settings/tasks`)

- List of daily activity templates: e.g., "Standard Day" with checkboxes: Record Morning Feeding, Record Egg Collection, Check Water, Record Mortality, Check Poultry Health, Record Evening Feeding, Submit Daily Report.
- Sort order, assign to role.
- On save, these appear in attendant's "Today's Farm Tasks" checklist.

#### Notifications (`/app/settings/notifications`)

- Toggle: low stock alert, vaccination due alert, missing daily report alert.
- Frequency: immediate, daily digest, weekly summary.

#### Public Site Content (`/app/settings/public`)

- Edit hero headline, tagline, about text, footer text, social links, SEO meta (title, description).
- Enable/disable product prices display on catalogue.
- Enable/disable contact form.

### 5.15 Activity Logs

#### Activity Log List (`/app/activity`)

- **Filters:** date range, user, module, action.
- **Table:** Date/Time, User (name), Module (e.g., "Egg Production", "Sale"), Action (e.g., "Record", "Void", "Update"), Record ID (link), Old Values (summary), New Values (summary), Reason, IP.
- **Export:** button to download CSV.

**Key actions logged:**
- Batch creation, status change.
- Egg production record insert/update.
- Mortality record insert.
- Feed purchase/issue.
- Sale record insert/payment/add/void.
- Expense record insert.
- Employee role/permission change.
- User login/logout (optional).

### 5.15 Offline & PWA Behaviour

#### Offline Support Scope (MVP)

| Feature | Offline | Sync on Reconnect |
|---------|---------|-------------------|
| View daily tasks | Yes (loaded on last online) | N/A |
| Draft egg production record | Yes, saved locally | Insert into `egg_production`, trigger stock movement, update dashboard |
| Draft mortality record | Yes | Insert into `mortality_records`, update batch population |
| Draft feed issue record | Yes | Insert into `feed_issues`, update inventory, update expense if needed |
| View batch details | Yes (cached) | N/A |
| Record health observation | Yes | Insert into `health_records` |
| Complete financial payment | No (requires server) | N/A |
| Finalise a sale | No (requires server confirmation) | N/A |
| Manage staff permissions | No | N/A |

#### Technical Implementation

- **Service Worker:** register on app shell; cache essential assets (JS, CSS, index.html, app shell).
- **IndexedDB schema:** store `offline_queue` table-like object with fields: id (UUID), type (enum: 'egg_production','mortality','feed_issue','health_record','sale'), payload (JSONB with all form data), created_at, device_id, status ('pending','synced','failed').
- **Sync Process (on app resume or pull-to-refresh):**
  1. Read all pending records from IndexedDB.
  2. For each, call Supabase RPC `sync_offline_record(payload)` which:
     - Validates business rules (stock constraints, permissions).
     - Inserts real record, returns new id.
     - Updates stock/ledgers.
     - Marks status = 'synced'.
  3. If any fail, mark status = 'failed'; show error list to manager.
  4. Clear synced records from DB.
- **Idempotency:** each payload includes `source_uuid`; if a record with same source_uuid already exists on server, skip insert (prevent duplicates if user submits twice while offline).
- **Online/Offline Banner:** top bar "You're online" / "Offline – changes will save locally"; colour coding (green/orange).
- **PWA Install:** "Add to Home Screen" banner for Chrome/Edge on Android, Safari on iOS (after enough visits).

### 5.16 Accessibility & Performance

- **WCAG 2.1 AA:** contrast ratios (forest on cream ≥ 4.5:1), focus visible, alt text on all images, form labels associated, skip links for keyboard navigation.
- **Touch targets:** minimum 44×44px for all interactive elements.
- **Font sizes:** scalable via browser zoom; no `px` locks that prevent zoom.
- **Performance:**
  - Images: next-gen formats (WebP), lazy-load below the fold.
  - Charts: throttle resize updates (debounce 100ms).
  - Tables: virtual scroll for >50 rows (not needed for MVP with ≤50 items).
  - API calls: Supabase real-time only where needed (e.g., activity logs); otherwise polling or on-demand.
  - Bundle: code-split per route (Next.js automatic).

### 5.17 Microcopy Library (excerpt)

| Context | Example |
|---------|---------|
| Form submit success | "Saved." / "Recorded." |
| Form submit error | "Please check the fields highlighted in red." |
| Confirmation dialog | "Are you sure you want to void this sale? This will reverse stock adjustments." |
| Empty state | "No batches yet. Add your first flock to get started." |
| Offline banner | "You're offline. Changes will save locally and sync when you're back online." |
| Toast (success) | "Sale recorded successfully." |
| Toast (error) | "Not enough stock. Adjust stock or check batch population." |
| Logout modal | "Are you sure you want to sign out?" |
| Password reset sent | "If an account exists with this email, we've sent a password reset link." |

### 5.18 Screen Inventory & Route Map (summary)

| Route | Title | Roles | Key Components |
|-------|-------|-------|----------------|
| `/` | Home | anon | Hero, products grid, contact form |
| `/app/dashboard` | Dashboard | owner, manager | 8 stat cards, 5 sections, quick actions |
| `/app/today` | Today's Tasks | attendant | Checklist, quick actions, offline banner |
| `/app/flocks` | Flock Management | owner, manager | List, filters, add new |
| `/app/flocks/[id]` | Batch Detail | owner, manager | Overview, population, tabs |
| `/app/eggs` | Egg Production | attendant, manager | List, add record, stock |
| `/app/eggs/stock` | Egg Stock | owner, manager | Available, adjustments |
| `/app/feed` | Feed Management | storekeeper, manager | Stock, purchases, issues |
| `/app/health` | Health & Medication | owner, manager, attendant | Records, vaccinations |
| `/app/mortality` | Mortality Records | owner, manager, attendant | Record, history |
| `/app/inventory` | Inventory | storekeeper, manager | List, adjust stock |
| `/app/sales/new` | New Sale | sales officer, manager | POS form, stock check |
| `/app/sales/[id]` | Sale Detail | sales officer | Items, payments, void |
| `/app/orders` | Orders Inbox | sales officer | Website enquiries |
| `/app/expenses` | Expenses | owner, manager, attendant | List, add expense |
| `/app/customers` | Customers | owner, manager, sales | List, profile, payments |
| `/app/suppliers` | Suppliers | owner, manager, storekeeper | List, profiles |
| `/app/employees` | Employees & Roles | owner, manager | List, invite, roles |
| `/app/reports` | Reports | owner, manager | Various analytics, export |
| `/app/settings` | Settings | owner | Farm config, tasks, notifications, public content |
| `/app/activity` | Activity Logs | owner, manager | History, export |
| `/app/notifications` | Notifications | owner, manager, attendant | Alerts, reminders |

---

## 6. Form Validation Summary (Zod schemas)

### 6.1 Egg Production Record

```js
const eggSchema = z.object({
  production_date: z.string().datetime(),
  poultry_house_id: z.uuid(),
  batch_id: z.uuid(),
  total_collected: z.number().int().min(0),
  broken_eggs: z.number().int().min(0),
  dirty_eggs: z.number().int().min(0),
  rejected_eggs: z.number().int().min(0),
}).refine(data => {
  const good = data.total_collected - data.broken_eggs - data.dirty_eggs - data.rejected_eggs;
  return good >= 0 && good <= data.total_collected;
}, "Good eggs must be non-negative and not exceed total");
```

### 6.2 Mortality Record

```js
const mortalitySchema = z.object({
  mortality_date: z.string().datetime(),
  poultry_type: z.enum(['layer','broiler','noiler']),
  batch_id: z.uuid(),
  quantity: z.number().int().positive(),
  suspected_reason: z.string().optional(),
  observations: z.string().optional(),
});
```

### 6.3 Feed Issue

```js
const feedIssueSchema = z.object({
  feed_type: z.enum(['starter','grower','finisher','layer_mash','other']),
  quantity_kg: z.number().positive(),
  receiving_batch_id: z.uuid().optional(),
  poultry_house_id: z.uuid(),
  reason: z.enum(['morning_feed','growth_supplement','wastage','other']),
  notes: z.string().optional(),
});
```

### 6.4 New Sale / POS

Complex; field-level validation + cross-field stock check in RPC.

### 6.5 Expense

```js
const expenseSchema = z.object({
  category: z.enum(['feed','medication','bird_purchase','transport','staff','electricity','water','repairs','packaging','other']),
  description: z.string().min(1),
  amount: z.number().positive(),
  payment_method: z.enum(['cash','bank_transfer','pos','other']),
  supplier_or_recipient: z.string().min(1),
  related_batch_id: z.uuid().optional(),
  notes: z.string().optional(),
});
```

### 6.6 Customer

```js
const customerSchema = z.object({
  full_name: z.string().min(1),
  phone: z.string().regex(/^[+]?[0-9]{8,15}$/),
  email: z.string().email().optional(),
  customer_type: z.enum(['individual','retailer','wholesaler','restaurant','other']),
  address: z.string().optional(),
  notes: z.string().optional(),
});
```

### 6.6 Supplier

```js
const supplierSchema = z.object({
  name: z.string().min(1),
  contact_name: z.string().optional(),
  phone: z.string().regex(/^[+]?[0-9]{8,15}$/).optional(),
  email: z.string().email().optional(),
  products_supplied: z.string().optional(),
  address: z.string().optional(),
});
```

---

## 7. Development Phased Roadmap (aligned with PRD)

| Phase | Focus | Key Deliverables |
|-------|-------|------------------|
| 1 | Brand & Design System | colours, typography, components, design tokens |
| 2 | Public Website | Home, About, Products, Contact, integrations (WhatsApp, Maps) |
| 3 | Supabase Project | Auth, RLS policies, storage buckets, core enums |
| 4 | Core Enums & Tables | poultry_type, batch_status, payment_status, expense_category, etc. |
| 5 | Role & Permission Matrix | roles, permissions, role_permissions, user_permission_overrides |
| 6 | Farm Configuration | farm_settings, poultry_houses, egg_units, task templates |
| 7 | Auth & First User | handle_new_user trigger, owner bootstrap |
| 8 | Flock Management | batches, movements, monitoring |
| 9 | Egg Production | records, stock, adjustments |
| 10 | Feed Management | purchases, issues, stock, alerts |
| 11 | Health & Mortality | records, vaccination reminders, population impact |
| 12 | Sales & Customers | POS, receipts, payments, balances |
| 13 | Inventory & Expenses | items, movements, expense tracking |
| 14 | Reports & Analytics | views, export, filters |
| 15 | Offline & PWA | IndexedDB queue, service worker, sync RPC |
| 16 | Testing & Launch | acceptance criteria, mobile testing, deployment |

---

## 8. Confirmation Checklist (before each screen goes to dev)

- [ ] Design tokens defined and used.
- [ ] Accessibility review (contrast, focus, touch target).
- [ ] Form schema written (Zod) and tested in Storybook.
- [ ] RLS policies drafted; security definer functions created.
- [ ] Trigger logic documented (stock constraints, population calc).
- [ ] Microcopy written and placed in UI.
- [ ] Mobile responsive test passed (devtools).
- [ ] Offline sync flow documented; IndexedDB schema agreed.
- [ ] Acceptance criteria from PRD test table mapped to unit tests.
- [ ] Owner/staff workflow reviewed and signed off.

---

## 9. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1 | 2025-01-24 | AI Assistant | Initial spec based on PRD v1.0. |
| 0.2 | – | – | – |

*End of UI/UX Specification*