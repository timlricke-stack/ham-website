/*
# Create shack equipment collection

1. New table
- `shack_equipment` — the operator's current station equipment, with a name, equipment type, description, image URL, key specifications, and display order.
- `id` — unique equipment identifier.
- `name` — display name for the radio, antenna, accessory, or other gear.
- `equipment_type` — category such as Transceiver, Antenna, or Portable Kit.
- `description` — personal notes about how the equipment is used.
- `image_url` — photo path or URL shown on the equipment page.
- `specs` — short key specifications shown as a compact detail line.
- `sort_order` — presentation order on the page.
- `created_at` — creation timestamp.
2. Security
- Enable RLS on `shack_equipment`.
- Grant only SELECT to anon and authenticated so visitors can browse the collection.
- Do not grant direct client INSERT/UPDATE/DELETE access. Admin writes go through password-verified SECURITY DEFINER functions.
- Add `admin_create_equipment` for password-protected inserts.
- Extend `admin_delete_row` to permit password-protected equipment deletion.
3. Seed content
- Adds three starter entries using the generated local equipment photos. These are examples and can be replaced or removed from the admin page.
*/

CREATE TABLE IF NOT EXISTS shack_equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  equipment_type text NOT NULL DEFAULT 'Other',
  description text,
  image_url text,
  specs text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE shack_equipment ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON shack_equipment TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON shack_equipment FROM anon, authenticated;

DROP POLICY IF EXISTS "public_read_shack_equipment" ON shack_equipment;
CREATE POLICY "public_read_shack_equipment" ON shack_equipment FOR SELECT
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_shack_equipment_sort ON shack_equipment (sort_order);
CREATE INDEX IF NOT EXISTS idx_shack_equipment_type ON shack_equipment (equipment_type);

CREATE OR REPLACE FUNCTION admin_create_equipment(
  p_password text,
  p_name text,
  p_equipment_type text,
  p_description text,
  p_image_url text,
  p_specs text,
  p_sort_order integer
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_name IS NULL OR length(trim(p_name)) = 0 OR length(p_name) > 200 THEN
    RAISE EXCEPTION 'Invalid equipment name';
  END IF;
  INSERT INTO shack_equipment (name, equipment_type, description, image_url, specs, sort_order)
  VALUES (
    trim(p_name),
    COALESCE(NULLIF(trim(p_equipment_type), ''), 'Other'),
    p_description,
    p_image_url,
    p_specs,
    COALESCE(p_sort_order, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM shack_equipment))
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_create_equipment(text, text, text, text, text, text, integer) TO anon, authenticated;

CREATE OR REPLACE FUNCTION admin_delete_row(
  p_password text,
  p_table text,
  p_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private_verify_admin_password(p_password) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  CASE p_table
    WHEN 'products' THEN DELETE FROM products WHERE id = p_id;
    WHEN 'blog_posts' THEN DELETE FROM blog_posts WHERE id = p_id;
    WHEN 'activities' THEN DELETE FROM activities WHERE id = p_id;
    WHEN 'shack_equipment' THEN DELETE FROM shack_equipment WHERE id = p_id;
    ELSE RAISE EXCEPTION 'Invalid table';
  END CASE;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_delete_row(text, text, uuid) TO anon, authenticated;

INSERT INTO shack_equipment (name, equipment_type, description, image_url, specs, sort_order)
SELECT * FROM (VALUES
  (
    'HF Transceiver',
    'Transceiver',
    'The main station rig for everyday HF operating, weekend nets, and chasing contacts from home.',
    '/equipment-hf-transceiver.webp',
    '100W HF / compact desktop station',
    1
  ),
  (
    'Portable Field Antenna',
    'Antenna',
    'A lightweight antenna setup for taking the station outside and getting on the air from a park or campsite.',
    '/equipment-antenna-system.webp',
    'Portable mast / wire antenna system',
    2
  ),
  (
    'Go-Box Portable Kit',
    'Portable Kit',
    'A grab-and-go operating kit with radio, microphone, battery, and cables ready for the next activation.',
    '/equipment-portable-kit.webp',
    'Transceiver / LiFePO4 battery / field cables',
    3
  )
) AS v(name, equipment_type, description, image_url, specs, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM shack_equipment e WHERE e.name = v.name);