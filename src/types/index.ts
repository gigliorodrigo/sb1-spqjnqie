export interface Restaurante {
  id: string;
  nome: string;
  slug: string;
  logo_url: string;
  ativo: boolean;
  created_at: string;
}

export interface JogoGlobal {
  id: string;
  nome: string;
  preco: number;
  imagem_url: string;
  categoria_duracao: 'Rápido' | 'Médio' | 'Longo';
  dificuldade: string;
  jogadores: string;
  descricao: string;
  video_url: string;
  categoria: string;
  created_at: string;
}

export interface JogoPorRestaurante {
  id: string;
  restaurante_id: string;
  jogo_id: string;
  ativo: boolean;
  quantidade: number;
  created_at: string;
}

export interface RegistroUsuario {
  id: string;
  restaurante_id: string;
  user_id: string | null;
  nome: string;
  is_admin: boolean;
  created_at: string;
}

export interface Pedido {
  id: string;
  restaurante_id: string;
  usuario_id: string;
  jogo_id: string;
  mesa: string;
  nome_usuario: string;
  status: 'Solicitado' | 'Ativo' | 'Devolvido' | 'Engano';
  horario: string;
  valor: number;
  created_at: string;
}

export interface Chamada {
  id: string;
  restaurante_id: string;
  usuario_id: string | null;
  mesa: string;
  nome_usuario: string;
  horario: string;
  status: string;
  created_at: string;
}
