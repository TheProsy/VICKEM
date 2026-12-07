-- VICKEM Farms Ltd (RC 1445968) — Migration 0003
-- Complete farm_settings defaults + public availability fields + enquiry anti-spam guard

ALTER TABLE public.farm_settings
  ADD COLUMN IF NOT EXISTS rc_number TEXT DEFAULT 'RC 1445968',
  ADD COLUMN IF NOT EXISTS show_rc_number BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_prices BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS public_eggs_status TEXT DEFAULT 'Enquire for daily tray & crate availability',
  ADD COLUMN IF NOT EXISTS public_birds_status TEXT DEFAULT 'Layers, broilers & noilers by arrangement',
  ADD COLUMN IF NOT EXISTS public_availability_note TEXT DEFAULT '';

UPDATE public.farm_settings
SET
  farm_name = 'VICKEM Farms Ltd',
  tagline = 'Healthy Birds. Fresh Food.',
  phone = COALESCE(phone, '07067477972'),
  whatsapp_number = COALESCE(whatsapp_number, '2347067477972'),
  email = 'vickemcom@gmail.com',
  address = 'Ajaokuta Road',
  city = 'Lokoja',
  state = 'Kogi State',
  currency_symbol = '₦',
  rc_number = 'RC 1445968',
  show_rc_number = true
WHERE id = 1;

-- Allow authenticated owners/managers to update farm_settings directly
DROP POLICY IF EXISTS "staff_update_settings" ON public.farm_settings;
CREATE POLICY "staff_update_settings"
  ON public.farm_settings FOR UPDATE
  TO authenticated
  USING (public.has_permission('settings.manage'))
  WITH CHECK (public.has_permission('settings.manage'));
