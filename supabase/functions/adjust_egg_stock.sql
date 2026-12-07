-- RPC: adjust_egg_stock
-- Purpose: Manually adjust egg stock with reason (for corrections, wastage, etc.)
CREATE OR REPLACE FUNCTION public.adjust_egg_stock(
  p_quantity INTEGER,
  p_reason TEXT,
  p_profile_id UUID DEFAULT NULL
)
RETURNS TABLE (
  new_available INTEGER,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available INTEGER;
  v_actor UUID;
BEGIN
  IF NOT public.has_permission('eggs.manage') AND NOT public.has_permission('eggs.record') THEN
    RAISE EXCEPTION 'Permission denied to adjust egg stock';
  END IF;

  v_actor := COALESCE(p_profile_id, auth.uid());

  SELECT COALESCE(SUM(quantity), 0) INTO v_available
    FROM egg_stock_movements;

  IF p_quantity IS NULL OR p_quantity = 0 THEN
    RAISE EXCEPTION 'Adjustment quantity must be non-zero';
  END IF;

  IF p_quantity < 0 AND (v_available + p_quantity) < 0 THEN
    RAISE EXCEPTION 'Insufficient egg stock. Available: %, cannot subtract %', v_available, (-p_quantity);
  END IF;

  INSERT INTO egg_stock_movements (
    movement_date, movement_type, quantity, reference_type, reference_id, reason, recorded_by
  ) VALUES (
    CURRENT_DATE, 'adjustment', p_quantity, 'manual_adjustment', NULL,
    p_reason, v_actor
  );

  v_available := v_available + p_quantity;

  RETURN QUERY SELECT
    v_available::INTEGER,
    CASE
      WHEN p_quantity > 0 THEN 'Stock adjusted. Added ' || p_quantity || ' eggs. New available: ' || v_available
      ELSE 'Stock adjusted. Removed ' || (-p_quantity) || ' eggs. New available: ' || v_available
    END;
END;
$$;
