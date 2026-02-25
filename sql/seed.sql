-- Seed data for Saveling demo
-- Family password: demo123
-- bcrypt hash of "demo123"

BEGIN;

-- Demo family
INSERT INTO families (id, handle, display_name, password_hash) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'smiths', 'The Smiths',
     '$2b$12$YuRwR.4gspRXR3XAcdV0vu5jJT2u9lYTKeCIAqORmMyVk2dhMzAGa')
ON CONFLICT (id) DO NOTHING;

-- Adults
INSERT INTO users (id, name, type, family_id) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'Paul', 'ADULT', 'a0000000-0000-0000-0000-000000000001'),
    ('b0000000-0000-0000-0000-000000000002', 'Rebecca', 'ADULT', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Children
INSERT INTO users (id, name, type, family_id) VALUES
    ('b0000000-0000-0000-0000-000000000003', 'Mikey', 'CHILD', 'a0000000-0000-0000-0000-000000000001'),
    ('b0000000-0000-0000-0000-000000000004', 'Veronica', 'CHILD', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Mikey's buckets
INSERT INTO buckets (id, name, icon_id) VALUES
    ('c0000000-0000-0000-0000-000000000001', 'Spend', 'shopping-cart'),
    ('c0000000-0000-0000-0000-000000000002', 'Save', 'piggy-bank'),
    ('c0000000-0000-0000-0000-000000000003', 'Give', 'hand-heart')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bucket_memberships (user_id, bucket_id) VALUES
    ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001'),
    ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000002'),
    ('b0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

-- Veronica's buckets
INSERT INTO buckets (id, name, icon_id) VALUES
    ('c0000000-0000-0000-0000-000000000004', 'Spend', 'shopping-cart'),
    ('c0000000-0000-0000-0000-000000000005', 'Save', 'piggy-bank'),
    ('c0000000-0000-0000-0000-000000000006', 'Give', 'hand-heart')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bucket_memberships (user_id, bucket_id) VALUES
    ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004'),
    ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000005'),
    ('b0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000006')
ON CONFLICT DO NOTHING;

-- Sample transactions for Mikey
INSERT INTO transactions (type, amount, date, note, bucket_id) VALUES
    ('DEPOSIT', 1000, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000001'),
    ('DEPOSIT', 500, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000002'),
    ('DEPOSIT', 250, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000003'),
    ('WITHDRAWAL', 350, now() - interval '5 days', 'Comic book', 'c0000000-0000-0000-0000-000000000001'),
    ('DEPOSIT', 1000, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000001'),
    ('DEPOSIT', 500, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000002'),
    ('DEPOSIT', 250, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

-- Sample transactions for Veronica
INSERT INTO transactions (type, amount, date, note, bucket_id) VALUES
    ('DEPOSIT', 800, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000004'),
    ('DEPOSIT', 400, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000005'),
    ('DEPOSIT', 200, now() - interval '7 days', 'Weekly allowance', 'c0000000-0000-0000-0000-000000000006'),
    ('WITHDRAWAL', 300, now() - interval '3 days', 'Stickers', 'c0000000-0000-0000-0000-000000000004'),
    ('DEPOSIT', 800, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000004'),
    ('DEPOSIT', 400, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000005'),
    ('DEPOSIT', 200, now(), 'Weekly allowance', 'c0000000-0000-0000-0000-000000000006')
ON CONFLICT DO NOTHING;

COMMIT;
