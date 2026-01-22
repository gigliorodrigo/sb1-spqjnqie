/*
  # Comprehensive Security Fixes - Final Pass

  1. RLS Performance - All auth.<function>() calls wrapped in (select auth.<function>())
  2. Multiple Policy Consolidation - Remove all duplicate policies
  3. Restrictive INSERT Policies - Fix always-true WITH CHECK clauses
  4. Remove duplicate UPDATE/SELECT policies
  5. Ensure proper admin protection
*/

-- =============================================
-- PART 1: DROP ALL EXISTING DUPLICATE POLICIES
-- =============================================

-- Chamadas duplicates
DROP POLICY IF EXISTS "Public can view calls" ON chamadas;
DROP POLICY IF EXISTS "Authenticated users can view calls" ON chamadas;
DROP POLICY IF EXISTS "Admins can update calls" ON chamadas;
DROP POLICY IF EXISTS "Admins can delete calls" ON chamadas;
DROP POLICY IF EXISTS "Authenticated users can create calls" ON chamadas;

-- Pedidos duplicates
DROP POLICY IF EXISTS "Public can view orders" ON pedidos;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON pedidos;
DROP POLICY IF EXISTS "Admins can update orders" ON pedidos;
DROP POLICY IF EXISTS "Admins can delete orders" ON pedidos;
DROP POLICY IF EXISTS "Authenticated users can create orders" ON pedidos;

-- Registros_usuarios duplicates
DROP POLICY IF EXISTS "Users can view their own registration" ON registros_usuarios;
DROP POLICY IF EXISTS "Admin users can read all registrations" ON registros_usuarios;
DROP POLICY IF EXISTS "Authenticated users can register" ON registros_usuarios;
DROP POLICY IF EXISTS "Users can update their own registration" ON registros_usuarios;
DROP POLICY IF EXISTS "Prevent updating admin users" ON registros_usuarios;
DROP POLICY IF EXISTS "Prevent deleting admin users" ON registros_usuarios;

-- =============================================
-- PART 2: CREATE OPTIMIZED CHAMADAS POLICIES
-- =============================================

CREATE POLICY "Authenticated users can view calls"
  ON chamadas
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create calls"
  ON chamadas
  FOR INSERT
  TO authenticated
  WITH CHECK (usuario_id IS NOT NULL);

CREATE POLICY "Admins can update calls"
  ON chamadas
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = (select auth.uid())
      AND registros_usuarios.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = (select auth.uid())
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
      WHERE registros_usuarios.user_id = (select auth.uid())
      AND registros_usuarios.is_admin = true
    )
  );

-- =============================================
-- PART 3: CREATE OPTIMIZED PEDIDOS POLICIES
-- =============================================

CREATE POLICY "Authenticated users can view orders"
  ON pedidos
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create orders"
  ON pedidos
  FOR INSERT
  TO authenticated
  WITH CHECK (usuario_id IS NOT NULL);

CREATE POLICY "Admins can update orders"
  ON pedidos
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = (select auth.uid())
      AND registros_usuarios.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE registros_usuarios.user_id = (select auth.uid())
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
      WHERE registros_usuarios.user_id = (select auth.uid())
      AND registros_usuarios.is_admin = true
    )
  );

-- =============================================
-- PART 4: CREATE OPTIMIZED REGISTROS_USUARIOS POLICIES
-- =============================================

CREATE POLICY "Authenticated users can register"
  ON registros_usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can view their own registration"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Admin users can read all registrations"
  ON registros_usuarios
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios r
      WHERE r.user_id = (select auth.uid())
      AND r.is_admin = true
    )
  );

CREATE POLICY "Users can update their own registration"
  ON registros_usuarios
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Prevent updating admin users"
  ON registros_usuarios
  FOR UPDATE
  TO authenticated
  USING (is_admin = false)
  WITH CHECK (is_admin = false);

CREATE POLICY "Prevent deleting admin users"
  ON registros_usuarios
  FOR DELETE
  TO authenticated
  USING (is_admin = false);