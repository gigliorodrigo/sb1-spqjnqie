/*
  # Fix registros_usuarios schema for Supabase Auth

  Changes:
  - Make `mesa` and `senha` columns optional (nullable)
  - Add `user_id` column to link with Supabase auth.users table
  - Add `is_admin` column to identify admin users

  This allows the table to work with Supabase Auth where passwords are managed by the auth service
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registros_usuarios' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE registros_usuarios ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registros_usuarios' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE registros_usuarios ADD COLUMN is_admin boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  ALTER TABLE registros_usuarios ALTER COLUMN mesa DROP NOT NULL;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE registros_usuarios ALTER COLUMN senha DROP NOT NULL;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;
