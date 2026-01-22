/*
  # Insert Default Categories

  1. New Data
    - Insert default game categories if they don't exist:
      - Party
      - Rápidos
      - Cartas
      - Estratégia Leve
*/

INSERT INTO categorias (nome) VALUES
  ('Party'),
  ('Rápidos'),
  ('Cartas'),
  ('Estratégia Leve')
ON CONFLICT (nome) DO NOTHING;
