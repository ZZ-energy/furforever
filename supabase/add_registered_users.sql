-- Add FurForever registered user profiles to an existing Supabase project.
-- Run this in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS registered_users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  city TEXT,
  preferred_pet_type TEXT NOT NULL CHECK (preferred_pet_type IN ('dog', 'cat', 'other', 'all')),
  home_type TEXT NOT NULL CHECK (home_type IN ('apartment', 'house')),
  has_yard BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE registered_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anonymous insert registered_users" ON registered_users;
DROP POLICY IF EXISTS "Allow authenticated insert own registered_users" ON registered_users;
DROP POLICY IF EXISTS "Allow authenticated read own registered_users" ON registered_users;
DROP POLICY IF EXISTS "Allow authenticated update own registered_users" ON registered_users;

CREATE POLICY "Allow anonymous insert registered_users"
  ON registered_users
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow authenticated insert own registered_users"
  ON registered_users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = id);

CREATE POLICY "Allow authenticated read own registered_users"
  ON registered_users
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id);

CREATE POLICY "Allow authenticated update own registered_users"
  ON registered_users
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = id)
  WITH CHECK (auth.uid()::text = id);

CREATE INDEX IF NOT EXISTS idx_registered_users_email ON registered_users(email);
