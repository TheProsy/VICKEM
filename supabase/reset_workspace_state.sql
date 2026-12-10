-- VICKEM Farms Ltd (RC 1445968) — Reset cloud workspace to a clean, real-only farm
-- Run this in the Supabase SQL Editor AFTER deploying the latest app build.
-- It removes all demo/stale records from farm_workspace_state while keeping
-- your farm settings (name, phone, prices already set in Settings).
-- WARNING: this deletes every flock, batch, sale, expense, feed, inventory and
-- employee record currently stored in the cloud workspace. Only run it if the
-- current data is demo/test data you want gone.

BEGIN;

INSERT INTO public.farm_workspace_state (id, state, updated_at)
VALUES (
  1,
  '{
    "settings": {
      "farmName": "VICKEM Farms Ltd",
      "tagline": "Healthy Birds. Fresh Food.",
      "phone": "07067477972",
      "whatsapp": "2347067477972",
      "email": "vickemcom@gmail.com",
      "address": "Ajaokuta Road",
      "city": "Lokoja",
      "state": "Kogi State",
      "showPrices": false,
      "lowFeedKg": 100,
      "mortalityAlertPct": 3,
      "rcNumber": "RC 1445968",
      "showRcNumber": true,
      "publicEggsStatus": "Enquire for daily tray & crate availability",
      "publicBirdsStatus": "Layers, broilers & noilers by arrangement",
      "publicAvailabilityNote": ""
    },
    "houses": [],
    "batches": [],
    "flockMovements": [],
    "mortality": [],
    "eggProduction": [],
    "eggAdjustments": [],
    "eggUnits": [
      { "id": "unit-egg", "name": "Single egg", "unit": "egg", "eggsPerUnit": 1, "price": 0, "active": true },
      { "id": "unit-tray", "name": "Tray (30 eggs)", "unit": "tray", "eggsPerUnit": 30, "price": 0, "active": true },
      { "id": "unit-crate", "name": "Crate (30 eggs)", "unit": "crate", "eggsPerUnit": 30, "price": 0, "active": true }
    ],
    "feedProducts": [],
    "feedPurchases": [],
    "feedIssues": [],
    "healthRecords": [],
    "vaccinations": [],
    "inventoryItems": [],
    "inventoryMovements": [],
    "customers": [],
    "suppliers": [],
    "sales": [],
    "payments": [],
    "supplierPayments": [],
    "expenses": [],
    "purchases": [],
    "orders": [],
    "employees": [],
    "tasks": [
      { "id": "task-1", "title": "Record morning feeding", "description": "Issue feed to all active batches.", "done": false },
      { "id": "task-2", "title": "Record egg collection", "description": "Collect and grade eggs from layer houses.", "done": false },
      { "id": "task-3", "title": "Check water supply", "description": "Confirm drinkers are clean and working.", "done": false },
      { "id": "task-4", "title": "Record bird deaths, if any", "description": "Log any mortality with suspected reason.", "done": false },
      { "id": "task-5", "title": "Check poultry health", "description": "Observe birds for signs of illness.", "done": false },
      { "id": "task-6", "title": "Record evening feeding", "description": "Issue the evening feed ration.", "done": false },
      { "id": "task-7", "title": "Submit daily farm report", "description": "Review and submit today''s records.", "done": false }
    ],
    "dailyReports": [],
    "activity": [],
    "syncQueue": []
  }'::jsonb,
  now()
)
ON CONFLICT (id) DO UPDATE
SET state = jsonb_set(
      EXCLUDED.state,
      '{settings}',
      EXCLUDED.state->'settings' || COALESCE(public.farm_workspace_state.state->'settings', '{}'::jsonb),
      true
    ),
    updated_at = now();

COMMIT;

-- Optional: remove obvious test enquiries from the website orders table.
-- Inspect the rows first, then uncomment if you want them gone.
-- DELETE FROM public.orders
-- WHERE customer_name ILIKE '%test%' OR customer_email ILIKE '%test%';
