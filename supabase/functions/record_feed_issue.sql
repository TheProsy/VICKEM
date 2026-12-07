-- RPC: record_feed_issue
-- Purpose: Record feed issued to a batch, deduct from inventory, create inventory movement
CREATE OR REPLACE FUNCTION public.record_feed_issue(
  p_product_id UUID,
  p_quantity_kg NUMERIC(12,2),
  p_receiving_batch_id UUID DEFAULT NULL,
  p_receiving_house_id UUID DEFAULT NULL,
  p_reason TEXT DEFAULT 'feed_issue',
  p_issued_by UUID DEFAULT NULL
)
RETURNS TABLE (
  issue_id UUID,
  new_stock_quantity NUMERIC(14,2),
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product feed_products%ROWTYPE;
  v_item inventory_items%ROWTYPE;
  v_new_stock NUMERIC(14,2);
  v_actor UUID;
BEGIN
  IF NOT public.has_permission('feed.manage') THEN
    RAISE EXCEPTION 'Permission denied to issue feed';
  END IF;

  v_actor := COALESCE(p_issued_by, auth.uid());

  SELECT * INTO v_product FROM feed_products WHERE id = p_product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Feed product not found';
  END IF;

  SELECT * INTO v_item FROM inventory_items WHERE name ILIKE '%' || v_product.name || '%' LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'No inventory item found for feed product: %', v_product.name;
  END IF;

  IF p_quantity_kg IS NULL OR p_quantity_kg <= 0 THEN
    RAISE EXCEPTION 'Feed issue quantity must be positive';
  ELSIF (v_item.current_quantity - p_quantity_kg) < 0 THEN
    RAISE EXCEPTION 'Insufficient feed stock. Available: % kg, Requested: % kg', v_item.current_quantity, p_quantity_kg;
  END IF;

  v_new_stock := v_item.current_quantity - p_quantity_kg;
  UPDATE inventory_items SET current_quantity = v_new_stock WHERE id = v_item.id;

  INSERT INTO feed_issues (
    product_id, quantity_kg, issued_to_batch_id, issued_to_house_id,
    reason, issued_by
  ) VALUES (
    p_product_id, p_quantity_kg, p_receiving_batch_id, p_receiving_house_id,
    p_reason, v_actor
  )
  RETURNING id INTO issue_id;

  INSERT INTO inventory_movements (
    item_id, movement_type, quantity, movement_date,
    reference_type, reference_id, recorded_by
  ) VALUES (
    v_item.id, 'issue', -p_quantity_kg, CURRENT_DATE,
    'feed_issue', issue_id, v_actor
  );

  RETURN QUERY SELECT
    issue_id::UUID,
    v_new_stock::NUMERIC(14,2),
    'Feed issued successfully. ' || p_quantity_kg || ' kg of ' || v_item.name || '. Remaining stock: ' || v_new_stock || ' ' || v_item.unit;
END;
$$;
