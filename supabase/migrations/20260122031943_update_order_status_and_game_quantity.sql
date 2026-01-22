/*
  # Update Order Status System and Game Quantity Management

  1. Changes to Tables
    - `pedidos`: Update status from "Não Pagou, Pago, Entregue" to "Solicitado, Ativo, Devolvido, Engano"
    - `jogos_por_restaurante`: Add `quantidade` column to track available quantity per restaurant
  
  2. Migration Details
    - Alter pedidos table to update status field default and add constraint
    - Add quantidade column to jogos_por_restaurante with default value 1
    - Add index on pedidos(restaurante_id, jogo_id, status) for efficient queries

  3. Security
    - RLS policies remain unchanged as they already restrict by user and restaurant
    - New columns follow existing patterns

  4. Important Notes
    - Status values: 'Solicitado' (requested), 'Ativo' (active/in use), 'Devolvido' (returned), 'Engano' (mistake)
    - quantidade defaults to 1 for backward compatibility
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'jogos_por_restaurante' AND column_name = 'quantidade'
  ) THEN
    ALTER TABLE jogos_por_restaurante ADD COLUMN quantidade integer DEFAULT 1 NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'status'
  ) THEN
    ALTER TABLE pedidos 
    ADD CONSTRAINT valid_status 
    CHECK (status IN ('Solicitado', 'Ativo', 'Devolvido', 'Engano'))
    NOT VALID;
    
    ALTER TABLE pedidos VALIDATE CONSTRAINT valid_status;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_pedidos_restaurant_game_status 
  ON pedidos(restaurante_id, jogo_id, status);

CREATE INDEX IF NOT EXISTS idx_jogos_por_restaurante_ativo
  ON jogos_por_restaurante(restaurante_id, ativo);
