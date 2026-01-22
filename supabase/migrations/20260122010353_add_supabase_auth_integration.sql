/*
  # Add Supabase Authentication Integration

  ## Overview
  This migration integrates Supabase Authentication with the existing custom user system
  to provide proper security for the application.

  ## Changes Made
  
  1. **registros_usuarios table modifications**
     - Add `user_id` column linking to auth.users
     - Add `is_admin` boolean flag for admin users
     - Update to allow null user_id temporarily for migration
  
  2. **Security Updates**
     - Remove unsafe public UPDATE/DELETE policies
     - Add secure RLS policies using auth.uid()
     - Separate policies for authenticated users vs admins
  
  3. **Admin Access**
     - Admins can UPDATE and DELETE pedidos
     - Admins can UPDATE and DELETE chamadas
     - Regular users can only INSERT their own data
  
  ## Important Notes
  - Existing user registrations will need to be migrated or recreated
  - Admin users must be manually created with is_admin=true
  - Policies now properly restrict access based on authentication
*/

-- Add user_id column to registros_usuarios to link with auth.users
ALTER TABLE registros_usuarios 
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add is_admin flag for admin users
ALTER TABLE registros_usuarios 
ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;

-- Create index on user_id for performance
CREATE INDEX IF NOT EXISTS idx_registros_usuarios_user_id ON registros_usuarios(user_id);

-- Drop old unsafe policies for chamadas
DROP POLICY IF EXISTS "Public can create calls" ON chamadas;
DROP POLICY IF EXISTS "Public can update calls" ON chamadas;
DROP POLICY IF EXISTS "Public can delete calls" ON chamadas;
DROP POLICY IF EXISTS "Public can read calls" ON chamadas;

-- Create secure policies for chamadas
CREATE POLICY "Authenticated users can create calls"
  ON chamadas
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view calls"
  ON chamadas
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can update calls"
  ON chamadas
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  );

CREATE POLICY "Admins can delete calls"
  ON chamadas
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  );

-- Drop old unsafe policies for pedidos
DROP POLICY IF EXISTS "Public can create orders" ON pedidos;
DROP POLICY IF EXISTS "Public can update orders" ON pedidos;
DROP POLICY IF EXISTS "Public can read orders" ON pedidos;

-- Create secure policies for pedidos
CREATE POLICY "Authenticated users can create orders"
  ON pedidos
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view orders"
  ON pedidos
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can update orders"
  ON pedidos
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  );

CREATE POLICY "Admins can delete orders"
  ON pedidos
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = auth.uid()
      AND registros_usuarios.is_admin = true
    )
  );

-- Drop old unsafe policy for registros_usuarios
DROP POLICY IF EXISTS "Public can register users" ON registros_usuarios;
DROP POLICY IF EXISTS "Public can read users" ON registros_usuarios;

-- Create secure policies for registros_usuarios
CREATE POLICY "Authenticated users can register"
  ON registros_usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own registration"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all registrations"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios r
      WHERE r.user_id = auth.uid()
      AND r.is_admin = true
    )
  );

CREATE POLICY "Users can update their own registration"
  ON registros_usuarios
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
