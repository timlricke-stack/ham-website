/*
# Create ham radio site tables

1. New Tables
- `products` — affiliate gear listings: name, description, category, price, image URL, affiliate link, featured flag, sort order.
- `blog_posts` — amateur radio blog articles: title, slug, excerpt, body, category, cover image, publish date, draft flag.
- `activities` — radio activities log (Parks on the Air, SOTA, etc.): title, type (pota/sota/other), location, park/reference id, date, description, contacts made, photos.
2. Security
- Enable RLS on all three tables.
- This is a public, no-sign-in content site: grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated with open policies so the anon-key frontend can read content and the owner can add/edit content from the app without accounts.
3. Grants
- Explicit CRUD grants to anon + authenticated so the Supabase Data API can reach the tables.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'General',
  price text,
  image_url text,
  affiliate_url text,
  featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL,
  excerpt text,
  body text,
  category text NOT NULL DEFAULT 'General',
  cover_image_url text,
  published_at timestamptz NOT NULL DEFAULT now(),
  is_draft boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blog_posts_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  activity_type text NOT NULL DEFAULT 'POTA',
  location text,
  park_reference text,
  activity_date date,
  description text,
  contacts_made integer,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON blog_posts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON activities TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_products" ON products;
CREATE POLICY "public_insert_products" ON products FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_products" ON products;
CREATE POLICY "public_update_products" ON products FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_products" ON products;
CREATE POLICY "public_delete_products" ON products FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_blog_posts" ON blog_posts;
CREATE POLICY "public_read_blog_posts" ON blog_posts FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_blog_posts" ON blog_posts;
CREATE POLICY "public_insert_blog_posts" ON blog_posts FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_blog_posts" ON blog_posts;
CREATE POLICY "public_update_blog_posts" ON blog_posts FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_blog_posts" ON blog_posts;
CREATE POLICY "public_delete_blog_posts" ON blog_posts FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_activities" ON activities;
CREATE POLICY "public_read_activities" ON activities FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_activities" ON activities;
CREATE POLICY "public_insert_activities" ON activities FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_activities" ON activities;
CREATE POLICY "public_update_activities" ON activities FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_activities" ON activities;
CREATE POLICY "public_delete_activities" ON activities FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_sort ON products (sort_order);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_date ON activities (activity_date DESC);