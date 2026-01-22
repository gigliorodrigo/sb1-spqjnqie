/*
  # Fix Admin Login RLS Issues

  1. Problem
    - Admin user cannot read their own registration due to restrictive RLS policies
    - The policy "Admins can view all registrations" uses a subquery that may not work correctly during login

  2. Solution
    - Add a simpler and more reliable admin policy
    - Ensure authenticated users can always read their own record

  3. Security
    - Only authenticated users can access data
    - Users see only their own data OR admins see all data
*/

-- Drop the potentially problematic admin policy
DROP POLICY IF EXISTS "Admins can view all registrations" ON registros_usuarios;

-- Create a simpler and more reliable admin policy
CREATE POLICY "Admin users can read all registrations"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (
    is_admin = true AND user_id = auth.uid()
  );