-- RPC: void_sale
-- Purpose: Void a sale, reverse stock deductions, create activity log
CREATE OR REPLACE FUNCTION public.void_sale(
  p_sale_id UUID,
  p_reason TEXT DEFAULT 'Voided by administrator'
)
RETURNS TABLE (
  void_sale_id UUID,
  reversed_eggs INTEGER,
  reversed_birds INTEGER,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sale sales%ROWTYPE;
  v_item sale_items%ROWTYPE;
  v_reversed_eggs INTEGER := 0;
  v_reversed_birds INTEGER := 0;
BEGIN
  IF NOT public.has_permission('sales.admin') THEN
    RAISE EXCEPTION 'Permission denied to void sales';
  END IF;

  SELECT * INTO v_sale FROM sales WHERE id = p_sale_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sale not found';
  END IF;

  IF v_sale.status = 'voided' THEN
    RAISE EXCEPTION 'Sale is already voided';
  END IF;

  UPDATE sales
  SET status = 'voided',
      notes = COALESCE(notes, '') || ' Voided: ' || p_reason
  WHERE id = p_sale_id;

  FOR v_item IN SELECT * FROM sale_items WHERE sale_id = p_sale_id LOOP
    IF v_item.batch_id IS NOT NULL THEN
      v_reversed_birds := v_reversed_birds + v_item.quantity::INTEGER;
      UPDATE poultry_batches
      SET current_quantity = current_quantity + v_item.quantity::INTEGER
      WHERE id = v_item.batch_id;
    ELSE
      v_reversed_eggs := v_reversed_eggs + (v_item.quantity * 30)::INTEGER;
      INSERT INTO egg_stock_movements (
        movement_date, movement_type, quantity, reference_type, reference_id, reason, recorded_by
      ) VALUES (
        CURRENT_DATE, 'adjustment', (v_item.quantity * 30)::INTEGER, 'sale_void', v_sale.id,
        'Sale voided: ' || p_reason, auth.uid()
      );
    END IF;
  END LOOP;

  INSERT INTO activity_logs (actor_id, action, module, record_id, old_values, new_values, reason)
  VALUES (
    auth.uid(), 'void', 'sale', p_sale_id,
    jsonb_build_object('status', 'completed'),
    jsonb_build_object('status', 'voided', 'void_reason', p_reason),
    p_reason
  );

  RETURN QUERY SELECT
    p_sale_id::UUID,
    v_reversed_eggs::INTEGER,
    v_reversed_birds::INTEGER,
    'Sale ' || p_sale_id::TEXT || ' voided. Reversed ' || v_reversed_eggs || ' eggs, ' || v_reversed_birds || ' birds.';
END;
$$;
