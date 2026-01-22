/*
  # Add Multiple Categories Support

  1. New Tables
    - `categorias` - Store available game categories
      - `id` (uuid, primary key)
      - `nome` (text, unique) - Category name
      - `created_at` (timestamp)
    - `jogo_categorias` - Junction table for many-to-many relationship
      - `id` (uuid, primary key)
      - `jogo_id` (uuid, foreign key)
      - `categoria_id` (uuid, foreign key)
      - `created_at` (timestamp)

  2. Changes
    - Keep `categoria` column in jogos_globais for backward compatibility (deprecated)
    - New filtering will use jogo_categorias junction table

  3. Security
    - Enable RLS on both tables
    - Public read access for categorias (everyone can see them)
    - Authenticated users can read jogo_categorias through jogos_globais
*/

CREATE TABLE IF NOT EXISTS categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are readable by everyone"
  ON categorias FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Only admins can insert categories"
  ON categorias FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE user_id = auth.uid() AND is_admin = true
    )
  );

CREATE TABLE IF NOT EXISTS jogo_categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jogo_id uuid NOT NULL REFERENCES jogos_globais(id) ON DELETE CASCADE,
  categoria_id uuid NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(jogo_id, categoria_id)
);

ALTER TABLE jogo_categorias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jogo categorias are readable by everyone"
  ON jogo_categorias FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Only admins can manage jogo categorias"
  ON jogo_categorias FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE user_id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Only admins can delete jogo categorias"
  ON jogo_categorias FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM registros_usuarios
      WHERE user_id = auth.uid() AND is_admin = true
    )
  );

CREATE INDEX IF NOT EXISTS idx_jogo_categorias_jogo_id ON jogo_categorias(jogo_id);
CREATE INDEX IF NOT EXISTS idx_jogo_categorias_categoria_id ON jogo_categorias(categoria_id);
