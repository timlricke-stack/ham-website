/*
# Seed starter content

1. Tables modified
- `products`: adds a few example affiliate gear listings across categories.
- `blog_posts`: adds two example articles.
- `activities`: adds example Parks on the Air activations.
2. Notes
- Rows are idempotent by natural keys (product name, post slug, activity title) so re-running will not duplicate.
*/

INSERT INTO products (name, description, category, price, affiliate_url, featured, sort_order)
SELECT * FROM (VALUES
  ('Yaesu FT-891', 'Compact 100W HF transceiver, great for portable and POTA work.', 'HF Radios', '$649.95', '#', true, 1),
  ('Icom IC-705', 'All-mode portable transceiver with GPS and Bluetooth.', 'HF Radios', '$1,399.00', '#', true, 2),
  ('Chameleon EMCOMM II Antenna', 'Portable broadband HF antenna for field operations.', 'Antennas', '$199.00', '#', false, 3),
  ('Bioenno Power 12V 9Ah LiFePO4 Battery', 'Lightweight battery with PCM protection, ideal for POTA.', 'Power', '$119.99', '#', true, 4),
  ('ARRL Antenna Book', 'The definitive reference for antenna design and construction.', 'Books & Reference', '$54.95', '#', false, 5),
  ('BaoFeng UV-5R', 'Budget-friendly dual-band handheld to get started.', 'Handhelds', '$29.99', '#', false, 6)
) AS v(name, description, category, price, affiliate_url, featured, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.name = v.name);

INSERT INTO blog_posts (title, slug, excerpt, body, category, published_at)
SELECT * FROM (VALUES
  (
    'Getting Started with Parks on the Air',
    'getting-started-with-parks-on-the-air',
    'Everything you need to activate your first park: gear, planning, and logging.',
    E'Parks on the Air (POTA) is one of the fastest growing activities in amateur radio, and for good reason: it combines the outdoors, portable operating, and the thrill of making contacts from beautiful places.\n\n## What You Need\nA basic POTA kit is simpler than most people think: a transceiver (even a QRP rig works), a portable antenna, a battery, and a logbook or app.\n\n## Planning Your Activation\nCheck the POTA map for a park near you, note the reference number, and make sure you have permission to operate from the location.\n\n## On the Air\nSpot yourself on the POTA site, call CQ, and work as many hunters as you can. Ten contacts make a valid activation.\n\n73 and happy activating!',
    'Parks on the Air',
    now() - interval '3 days'
  ),
  (
    'Choosing Your First HF Radio',
    'choosing-your-first-hf-radio',
    'A practical guide to picking an HF transceiver when you are new to the hobby.',
    E'Buying your first HF radio can feel overwhelming. The good news: nearly any modern transceiver will make contacts.\n\n## Set a Budget\nDecide what you can spend on the radio alone, then budget for the antenna — it matters more than the radio.\n\n## New vs Used\nThe used market offers tremendous value on older 100W transceivers.\n\n## Portability Matters\nIf you plan to do POTA or SOTA, weight and battery draw become big factors.\n\n## Recommendations\nStart with a solid, well-supported rig and upgrade later once you know what part of the hobby you enjoy most.',
    'Getting Started',
    now() - interval '10 days'
  )
) AS v(title, slug, excerpt, body, category, published_at)
WHERE NOT EXISTS (SELECT 1 FROM blog_posts b WHERE b.slug = v.slug);

INSERT INTO activities (title, activity_type, location, park_reference, activity_date, description, contacts_made)
SELECT * FROM (VALUES
  (
    'Activation at Riverview State Park',
    'POTA',
    'Riverview State Park, TX',
    'K-1234',
    CURRENT_DATE - 7,
    'Beautiful fall morning on 20m and 40m with the linked dipole strung between two oaks. Steady pileup for two hours.',
    42
  ),
  (
    'Activation at Bluff Ridge Recreation Area',
    'POTA',
    'Bluff Ridge Recreation Area, OK',
    'K-5678',
    CURRENT_DATE - 21,
    'QRP attempt with 5 watts and the IC-705. Slow start on 40m, but 20m opened up nicely around lunch.',
    23
  ),
  (
    'Summit Activation — Blacktop Mountain',
    'SOTA',
    'Blacktop Mountain, AR',
    'W5A/001',
    CURRENT_DATE - 40,
    'Hiked to the summit at sunrise. VHF contacts down into the valley and a surprise DX station on 17m.',
    15
  )
) AS v(title, activity_type, location, park_reference, activity_date, description, contacts_made)
WHERE NOT EXISTS (SELECT 1 FROM activities a WHERE a.title = v.title);