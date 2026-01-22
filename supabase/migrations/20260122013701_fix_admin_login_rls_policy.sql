/*
  # Fix Admin Login RLS Policy

  The issue: When an admin tries to login, the system needs to query the 
  registros_usuarios table to check if is_admin = true. However, the previous
  RLS policies were preventing authenticated users from reading their own data
  after login due to the complex admin check.

  Solution: Simplify the SELECT policies to allow users to always read their
  own registration data, which is necessary for the login flow.
*/

-- Drop the problematic admin read policy
DROP POLICY IF EXISTS "Admin users can read all registrations" ON registros_usuarios;

-- Recreate with a simpler approach - users can always read their own data
CREATE POLICY "Users can read their own data"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Add a separate policy for admins to read all registrations using a more efficient approach
CREATE POLICY "Admins can view all registrations"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (
    (select is_admin from registros_usuarios where user_id = (select auth.uid()) limit 1) = true
  );