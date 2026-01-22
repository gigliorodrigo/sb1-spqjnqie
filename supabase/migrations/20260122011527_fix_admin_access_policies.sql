/*
  # Fix Admin Access Policies

  1. Security Changes
    - Remove insecure "Public can view users for login" policy that uses USING (true)
    - Keep policy for authenticated users to view their own registration
    - Keep admin policy to view all registrations
    - Ensure proper authentication checks

  2. Notes
    - RLS remains enabled
    - Only authenticated users can see their own data
    - Admins can see all user registrations
*/

-- Remove the insecure public policy
DROP POLICY IF EXISTS "Public can view users for login" ON registros_usuarios;

-- The existing policies are sufficient:
-- 1. "Users can view their own registration" - allows authenticated users to see their data
-- 2. "Admins can view all registrations" - allows admins to see everyone's data
-- 3. These policies work together to provide proper access control