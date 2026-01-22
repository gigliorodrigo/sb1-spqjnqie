/*
  # Mudar campo tempo para categoria_duracao nos jogos

  1. Changes
    - Rename `tempo` column to `categoria_duracao` in `jogos_globais` table
    - Change type from integer (minutos) to text (categoria: Rápido, Médio, Longo)
    - Set default value to 'Médio'
  
  2. Migration Strategy
    - Add new column `categoria_duracao`
    - Copy existing data with mapping (convert minutes to categories)
    - Drop old `tempo` column
    - Add default value to new column
  
  3. Data Mapping
    - 0-15 min → 'Rápido'
    - 16-45 min → 'Médio'
    - 46+ min → 'Longo'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'jogos_globais' AND column_name = 'categoria_duracao'
  ) THEN
    ALTER TABLE jogos_globais ADD COLUMN categoria_duracao text DEFAULT 'Médio';
    
    UPDATE jogos_globais
    SET categoria_duracao = CASE
      WHEN tempo <= 15 THEN 'Rápido'
      WHEN tempo <= 45 THEN 'Médio'
      ELSE 'Longo'
    END;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'jogos_globais' AND column_name = 'tempo'
  ) THEN
    ALTER TABLE jogos_globais DROP COLUMN tempo;
  END IF;
END $$;