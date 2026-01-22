/*
  # Remove campo mesa de registros_usuarios

  1. Changes
    - Remove `mesa` column from `registros_usuarios` table
    - Mesa será adicionada dinamicamente quando o usuário pedir um jogo
  
  2. Strategy
    - Drop column `mesa` from table
    - registro_usuarios agora contém apenas: restaurante_id, user_id, nome, is_admin
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'registros_usuarios' AND column_name = 'mesa'
  ) THEN
    ALTER TABLE registros_usuarios DROP COLUMN mesa;
  END IF;
END $$;