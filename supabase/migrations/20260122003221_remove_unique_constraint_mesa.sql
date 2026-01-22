/*
  # Remove unique constraint from mesa in registros_usuarios

  1. Changes
    - Drop the UNIQUE constraint on (restaurante_id, mesa) from registros_usuarios table
    - This allows multiple users to register for the same table number

  2. Notes
    - This change enables multiple people at the same table to each have their own account
*/

-- Drop the unique constraint on restaurante_id and mesa
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'registros_usuarios_restaurante_id_mesa_key'
  ) THEN
    ALTER TABLE registros_usuarios 
    DROP CONSTRAINT registros_usuarios_restaurante_id_mesa_key;
  END IF;
END $$;