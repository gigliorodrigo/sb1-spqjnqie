/*
  # Simplify RLS Policies for Registros Usuarios

  Issue: Multiple conflicting SELECT policies and complex subqueries were
  preventing the admin login from working. The "Admins can view all registrations"
  policy with nested SELECT was causing issues.

  Solution: Remove all conflicting policies and create simple, effective ones:
  - Users can only read their own registration
  - Users can only update their own registration
  - Users can only insert their own registration
  - Prevent deletion of admin users
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Admins can view all registrations" ON registros_usuarios;
DROP POLICY IF EXISTS "Users can read their own data" ON registros_usuarios;
DROP POLICY IF EXISTS "Users can view their own registration" ON registros_usuarios;
DROP POLICY IF EXISTS "Users can update their own registration" ON registros_usuarios;
DROP POLICY IF EXISTS "Authenticated users can register" ON registros_usuarios;
DROP POLICY IF EXISTS "Prevent updating admin users" ON registros_usuarios;
DROP POLICY IF EXISTS "Prevent deleting admin users" ON registros_usuarios;

-- Simple SELECT policy: users can read their own registration
CREATE POLICY "Users can read their own registration"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- INSERT policy: users can register themselves
CREATE POLICY "Users can insert their own registration"
  ON registros_usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- UPDATE policy: users can update their own registration
CREATE POLICY "Users can update their own registration"
  ON registros_usuarios
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- DELETE policy: prevent deletion
CREATE POLICY "No one can delete registrations"
  ON registros_usuarios
  FOR DELETE
  TO authenticated
  USING (false);