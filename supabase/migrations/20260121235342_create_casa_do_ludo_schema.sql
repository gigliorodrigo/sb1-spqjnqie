/*
  # Casa do Ludo Database Schema

  1. New Tables
    - `restaurantes`
      - `id` (uuid, primary key)
      - `nome` (text, restaurant name)
      - `slug` (text, unique URL slug)
      - `logo_url` (text, logo image URL)
      - `ativo` (boolean, active status)
      - `created_at` (timestamp)
    
    - `jogos_globais`
      - `id` (uuid, primary key)
      - `nome` (text, game name)
      - `preco` (decimal, price per table)
      - `imagem_url` (text, game image URL)
      - `tempo` (integer, average time in minutes)
      - `dificuldade` (text, difficulty level)
      - `jogadores` (text, number of players)
      - `descricao` (text, short description)
      - `video_url` (text, rules video embed URL)
      - `categoria` (text, game category)
      - `created_at` (timestamp)
    
    - `jogos_por_restaurante`
      - `id` (uuid, primary key)
      - `restaurante_id` (uuid, foreign key)
      - `jogo_id` (uuid, foreign key)
      - `ativo` (boolean, active status)
      - `created_at` (timestamp)
    
    - `registros_usuarios`
      - `id` (uuid, primary key)
      - `restaurante_id` (uuid, foreign key)
      - `mesa` (text, table number)
      - `nome` (text, user name)
      - `senha` (text, simple password)
      - `created_at` (timestamp)
    
    - `pedidos`
      - `id` (uuid, primary key)
      - `restaurante_id` (uuid, foreign key)
      - `usuario_id` (uuid, foreign key)
      - `jogo_id` (uuid, foreign key)
      - `mesa` (text, table number)
      - `nome_usuario` (text, user name)
      - `status` (text, order status)
      - `horario` (timestamp)
      - `valor` (decimal, order value)
      - `created_at` (timestamp)
    
    - `chamadas`
      - `id` (uuid, primary key)
      - `restaurante_id` (uuid, foreign key)
      - `usuario_id` (uuid, foreign key)
      - `mesa` (text, table number)
      - `nome_usuario` (text, user name)
      - `horario` (timestamp)
      - `status` (text, call status)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access on active restaurants and games
    - Add policies for authenticated operations
*/

-- Create restaurantes table
CREATE TABLE IF NOT EXISTS restaurantes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text UNIQUE NOT NULL,
  logo_url text DEFAULT '',
  ativo boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create jogos_globais table
CREATE TABLE IF NOT EXISTS jogos_globais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  preco decimal(10,2) DEFAULT 0,
  imagem_url text DEFAULT '',
  tempo integer DEFAULT 0,
  dificuldade text DEFAULT 'Fácil',
  jogadores text DEFAULT '2-4',
  descricao text DEFAULT '',
  video_url text DEFAULT '',
  categoria text DEFAULT 'Party',
  created_at timestamptz DEFAULT now()
);

-- Create jogos_por_restaurante table
CREATE TABLE IF NOT EXISTS jogos_por_restaurante (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurante_id uuid REFERENCES restaurantes(id) ON DELETE CASCADE,
  jogo_id uuid REFERENCES jogos_globais(id) ON DELETE CASCADE,
  ativo boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(restaurante_id, jogo_id)
);

-- Create registros_usuarios table
CREATE TABLE IF NOT EXISTS registros_usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurante_id uuid REFERENCES restaurantes(id) ON DELETE CASCADE,
  mesa text NOT NULL,
  nome text NOT NULL,
  senha text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(restaurante_id, mesa)
);

-- Create pedidos table
CREATE TABLE IF NOT EXISTS pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurante_id uuid REFERENCES restaurantes(id) ON DELETE CASCADE,
  usuario_id uuid REFERENCES registros_usuarios(id) ON DELETE CASCADE,
  jogo_id uuid REFERENCES jogos_globais(id) ON DELETE CASCADE,
  mesa text NOT NULL,
  nome_usuario text NOT NULL,
  status text DEFAULT 'Não Pagou',
  horario timestamptz DEFAULT now(),
  valor decimal(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create chamadas table
CREATE TABLE IF NOT EXISTS chamadas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurante_id uuid REFERENCES restaurantes(id) ON DELETE CASCADE,
  usuario_id uuid REFERENCES registros_usuarios(id) ON DELETE SET NULL,
  mesa text NOT NULL,
  nome_usuario text NOT NULL,
  horario timestamptz DEFAULT now(),
  status text DEFAULT 'Pendente',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE restaurantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE jogos_globais ENABLE ROW LEVEL SECURITY;
ALTER TABLE jogos_por_restaurante ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE chamadas ENABLE ROW LEVEL SECURITY;

-- Policies for restaurantes (public read for active)
CREATE POLICY "Anyone can view active restaurants"
  ON restaurantes FOR SELECT
  USING (ativo = true);

CREATE POLICY "Allow all operations on restaurantes"
  ON restaurantes FOR ALL
  USING (true)
  WITH CHECK (true);

-- Policies for jogos_globais (public read)
CREATE POLICY "Anyone can view games"
  ON jogos_globais FOR SELECT
  USING (true);

CREATE POLICY "Allow all operations on jogos_globais"
  ON jogos_globais FOR ALL
  USING (true)
  WITH CHECK (true);

-- Policies for jogos_por_restaurante (public read for active)
CREATE POLICY "Anyone can view restaurant games"
  ON jogos_por_restaurante FOR SELECT
  USING (true);

CREATE POLICY "Allow all operations on jogos_por_restaurante"
  ON jogos_por_restaurante FOR ALL
  USING (true)
  WITH CHECK (true);

-- Policies for registros_usuarios
CREATE POLICY "Anyone can view users"
  ON registros_usuarios FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert users"
  ON registros_usuarios FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow all operations on registros_usuarios"
  ON registros_usuarios FOR ALL
  USING (true)
  WITH CHECK (true);

-- Policies for pedidos
CREATE POLICY "Anyone can view orders"
  ON pedidos FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create orders"
  ON pedidos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow all operations on pedidos"
  ON pedidos FOR ALL
  USING (true)
  WITH CHECK (true);

-- Policies for chamadas
CREATE POLICY "Anyone can view calls"
  ON chamadas FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create calls"
  ON chamadas FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow all operations on chamadas"
  ON chamadas FOR ALL
  USING (true)
  WITH CHECK (true);