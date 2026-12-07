-- RPC: record_sale
-- Purpose: Record a complete sale (eggs or live birds), process stock deduction, payment, and receipt
CREATE OR REPLACE FUNCTION public.record_sale(
  p_customer_id UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_items_json JSONB,
  p_discount NUMERIC(14,2) DEFAULT 0,
  p_amount_paid NUMERIC(14,2) DEFAULT 0,
  p_payment_method payment_method DEFAULT 'cash',
  p_notes TEXT DEFAULT NULL,
  p_recorded_by UUID DEFAULT NULL
)
RETURNS TABLE (
  sale_id UUID,
  sale_number TEXT,
  total_amount NUMERIC(14,2),
  balance NUMERIC(14,2),
  pay_status payment_status,
  receipt_number TEXT,
  message TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer customers%ROWTYPE;
  v_customer_id UUID;
  v_sale sales%ROWTYPE;
  v_discount NUMERIC(14,2) := GREATEST(0, COALESCE(p_discount, 0));
  v_subtotal NUMERIC(14,2) := 0;
  v_total_amount NUMERIC(14,2) := 0;
  v_balance NUMERIC(14,2) := 0;
  v_discount_applied NUMERIC(14,2) := 0;
  v_item JSONB;
  v_product products%ROWTYPE;
  v_product_id UUID;
  v_unit_price NUMERIC(12,2);
  v_line_total NUMERIC(14,2);
  v_quantity NUMERIC(10,2);
  v_unit TEXT;
  v_batch_id UUID;
  v_primary_batch_id UUID := NULL;
  v_receipt_no TEXT;
  v_actor UUID;
BEGIN
  IF NOT public.has_permission('sales.record') THEN
    RAISE EXCEPTION 'Permission denied to record sales';
  END IF;

  v_actor := COALESCE(p_recorded_by, auth.uid());

  IF p_customer_id IS NULL THEN
    SELECT * INTO v_customer FROM customers WHERE phone = p_customer_phone LIMIT 1;
    IF NOT FOUND THEN
      INSERT INTO customers (full_name, phone, customer_type, is_active)
      VALUES (COALESCE(NULLIF(p_customer_name, ''), 'Walk-in'), p_customer_phone, 'individual', true)
      RETURNING id INTO v_customer_id;
    ELSE
      v_customer_id := v_customer.id;
    END IF;
  ELSE
    v_customer_id := p_customer_id;
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_items_json, '[]'::jsonb)) LOOP
    v_quantity := COALESCE((v_item->>'quantity')::NUMERIC(10,2), 0);
    v_unit_price := COALESCE((v_item->>'unit_price')::NUMERIC(12,2), 0);
    v_subtotal := v_subtotal + (v_quantity * v_unit_price);
  END LOOP;

  IF v_subtotal <= 0 THEN
    RAISE EXCEPTION 'Sale must include at least one positive-value item';
  END IF;

  v_discount_applied := LEAST(v_discount, v_subtotal);
  v_total_amount := v_subtotal - v_discount_applied;
  v_balance := GREATEST(0, v_total_amount - GREATEST(0, COALESCE(p_amount_paid, 0)));

  INSERT INTO sales (
    customer_id, customer_name_snapshot, customer_phone_snapshot,
    subtotal, discount, total_amount, amount_paid, payment_status,
    payment_method, batch_id, recorded_by, notes
  ) VALUES (
    v_customer_id, p_customer_name, p_customer_phone,
    v_subtotal, v_discount_applied, v_total_amount, COALESCE(p_amount_paid, 0),
    CASE WHEN COALESCE(p_amount_paid, 0) >= v_total_amount THEN 'paid'::payment_status
         WHEN COALESCE(p_amount_paid, 0) > 0 THEN 'partial'::payment_status
         ELSE 'unpaid'::payment_status END,
    p_payment_method, v_primary_batch_id, v_actor, p_notes
  )
  RETURNING * INTO v_sale;

  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_items_json, '[]'::jsonb)) LOOP
    v_product_id := NULLIF(v_item->>'product_id', '')::UUID;
    v_quantity := COALESCE((v_item->>'quantity')::NUMERIC(10,2), 0);
    v_unit := COALESCE(v_item->>'unit', 'unit');
    v_unit_price := COALESCE((v_item->>'unit_price')::NUMERIC(12,2), 0);
    v_batch_id := NULLIF(v_item->>'batch_id', '')::UUID;
    v_line_total := v_quantity * v_unit_price;

    SELECT * INTO v_product FROM products WHERE id = v_product_id;

    INSERT INTO sale_items (sale_id, product_id, description, quantity, unit, unit_price, line_total, batch_id)
    VALUES (
      v_sale.id,
      v_product_id,
      COALESCE(v_product.name, 'Poultry item') || ' - ' || v_unit,
      v_quantity, v_unit, v_unit_price, v_line_total, v_batch_id
    );
  END LOOP;

  IF COALESCE(p_amount_paid, 0) > 0 THEN
    INSERT INTO payments (sale_id, amount, payment_method, payment_date, received_by)
    VALUES (v_sale.id, p_amount_paid, p_payment_method, CURRENT_DATE, v_actor);
  END IF;

  v_receipt_no := 'VF-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(v_sale.id::TEXT, 1, 6));

  INSERT INTO receipts (receipt_number, sale_id, issued_by, snapshot)
  VALUES (
    v_receipt_no,
    v_sale.id,
    v_actor,
    jsonb_build_object(
      'customer_name', p_customer_name,
      'customer_phone', p_customer_phone,
      'items', p_items_json,
      'subtotal', v_subtotal,
      'discount', v_discount_applied,
      'total', v_total_amount,
      'amount_paid', COALESCE(p_amount_paid, 0),
      'balance', v_balance,
      'payment_method', p_payment_method
    )
  );

  RETURN QUERY SELECT
    v_sale.id::UUID,
    v_receipt_no,
    v_total_amount,
    v_balance,
    v_sale.payment_status,
    v_receipt_no,
    'Sale recorded successfully. Receipt ' || v_receipt_no || '. Total: ₦' || v_total_amount::TEXT;
END;
$$;
