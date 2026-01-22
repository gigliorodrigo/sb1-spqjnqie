/*
  # Protect Admin User from Gerenciamento

  1. New RLS Policies
    - Block UPDATE and DELETE operations on admin users
    - Only allow editing non-admin users
    - Prevent accidental deletion of the admin account

  2. Security
    - Admin users are protected from modification through the panel
    - Only non-admin users can be edited or deleted
    - Admin account remains immutable for system stability
*/

-- Block UPDATE of admin users
CREATE POLICY "Prevent updating admin users"
  ON registros_usuarios
  FOR UPDATE
  TO authenticated
  USING (is_admin = false)
  WITH CHECK (is_admin = false);

-- Block DELETE of admin users
CREATE POLICY "Prevent deleting admin users"
  ON registros_usuarios
  FOR DELETE
  TO authenticated
  USING (is_admin = false);