-- RPC: record_egg_production
-- Purpose: Record daily egg production, calculate good eggs, update egg stock ledger
CREATE OR REPLACE FUNCTION public.record_egg_production(
  p_production_date DATE,
  p_poultry_house_id UUID,
  p_batch_id UUID,
  p_total_collected INTEGER,
  p_broken_eggs INTEGER DEFAULT 0,
  p_dirty_eggs INTEGER DEFAULT 0,
  p_rejected_eggs INTEGER DEFAULT 0,
  p_recorded_by UUID DEFAULT NULL
)
RETURNS TABLE (
  record_id UUID,
  good_eggs INTEGER,
  production_rate NUMERIC(5,2),
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_batch poultry_batches%ROWTYPE;
  v_good_eggs INTEGER;
  v_production_rate NUMERIC(5,2);
  v_live_layers NUMERIC(10,2);
  v_actor UUID;
BEGIN
  IF NOT public.has_permission('eggs.record') THEN
    RAISE EXCEPTION 'Permission denied to record egg production';
  END IF;

  v_actor := COALESCE(p_recorded_by, auth.uid());

  SELECT * INTO v_batch FROM poultry_batches WHERE id = p_batch_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Batch not found';
  END IF;

  IF v_batch.poultry_type != 'layer' THEN
    RAISE EXCEPTION 'Batch is not a layer batch';
  END IF;

  v_good_eggs := GREATEST(0, p_total_collected - COALESCE(p_broken_eggs, 0) - COALESCE(p_dirty_eggs, 0) - COALESCE(p_rejected_eggs, 0));

  v_live_layers := v_batch.current_quantity::NUMERIC(10,2);
  IF v_live_layers > 0 THEN
    v_production_rate := LEAST(999.99, (v_good_eggs::NUMERIC(10,2) / v_live_layers) * 100);
  ELSE
    v_production_rate := 0;
  END IF;

  INSERT INTO egg_production (
    production_date, poultry_house_id, batch_id,
    total_collected, good_eggs, broken_eggs, dirty_eggs, rejected_eggs,
    recorded_by
  ) VALUES (
    p_production_date, p_poultry_house_id, p_batch_id,
    p_total_collected, v_good_eggs, COALESCE(p_broken_eggs, 0), COALESCE(p_dirty_eggs, 0), COALESCE(p_rejected_eggs, 0),
    v_actor
  )
  RETURNING id INTO record_id;

  IF v_good_eggs > 0 THEN
    INSERT INTO egg_stock_movements (
      movement_date, movement_type, quantity, reference_type, reference_id, reason, recorded_by
    ) VALUES (
      p_production_date, 'production', v_good_eggs, 'egg_production', record_id,
      'Daily egg production recorded', v_actor
    );
  END IF;

  RETURN QUERY SELECT
    record_id::UUID,
    v_good_eggs::INTEGER,
    ROUND(v_production_rate::NUMERIC(5,2), 2),
    'Egg production recorded. Good eggs: ' || v_good_eggs || ' of ' || p_total_collected || ' total. Rate: ' || ROUND(v_production_rate, 2)::TEXT || '%';
END;
$$;
