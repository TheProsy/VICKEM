-- RPC: record_mortality
-- Purpose: Record bird mortality, update batch population, create linked flock_movement
CREATE OR REPLACE FUNCTION public.record_mortality(
  p_batch_id UUID,
  p_mortality_date DATE,
  p_quantity INTEGER,
  p_suspected_reason TEXT DEFAULT NULL,
  p_observations TEXT DEFAULT NULL,
  p_reported_by UUID DEFAULT NULL
)
RETURNS TABLE (
  record_id UUID,
  new_batch_population INTEGER,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_batch poultry_batches%ROWTYPE;
  v_new_population INTEGER;
  v_movement_id UUID;
  v_actor UUID;
BEGIN
  IF NOT public.has_permission('mortality.record') THEN
    RAISE EXCEPTION 'Permission denied to record mortality';
  END IF;

  v_actor := COALESCE(p_reported_by, auth.uid());

  SELECT * INTO v_batch FROM poultry_batches WHERE id = p_batch_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Batch not found';
  END IF;

  IF v_batch.status IN ('sold', 'completed', 'archived') THEN
    RAISE EXCEPTION 'Batch is not active';
  END IF;

  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'Mortality quantity must be positive';
  ELSIF p_quantity > v_batch.current_quantity THEN
    RAISE EXCEPTION 'Mortality quantity exceeds current batch population';
  END IF;

  INSERT INTO mortality_records (
    mortality_date, batch_id, poultry_type, quantity,
    suspected_reason, observations, reported_by, flock_movement_id
  ) VALUES (
    p_mortality_date, p_batch_id, v_batch.poultry_type,
    p_quantity, p_suspected_reason, p_observations,
    v_actor, NULL
  )
  RETURNING id INTO record_id;

  v_new_population := v_batch.current_quantity - p_quantity;
  UPDATE poultry_batches SET current_quantity = v_new_population WHERE id = p_batch_id;

  INSERT INTO flock_movements (
    batch_id, movement_type, quantity, movement_date, reason, recorded_by
  ) VALUES (
    p_batch_id, 'mortality', -p_quantity, p_mortality_date,
    p_suspected_reason, v_actor
  )
  RETURNING id INTO v_movement_id;

  UPDATE mortality_records SET flock_movement_id = v_movement_id WHERE id = record_id;

  RETURN QUERY SELECT
    record_id::UUID,
    v_new_population::INTEGER,
    'Mortality recorded. ' || p_quantity || ' birds removed. Remaining: ' || v_new_population;
END;
$$;
