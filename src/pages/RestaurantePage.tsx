import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Restaurante, JogoGlobal, RegistroUsuario } from '../types';
import { Header } from '../components/Header';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { SuccessModal } from '../components/SuccessModal';
import { PageHead } from '../components/PageHead';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal';
import { Search, Clock, Users, Target, Play, Phone, X, LogOut } from 'lucide-react';

interface RestaurantePageProps {
  slug: string;
}

export function RestaurantePage({ slug }: RestaurantePageProps) {
  const { user, registroUsuario, loading: authLoading, signUp, signIn, logout } = useAuth();
  const [restaurante, setRestaurante] = useState<Restaurante | null>(null);
  const [jogos, setJogos] = useState<JogoGlobal[]>([]);
  const [filteredJogos, setFilteredJogos] = useState<JogoGlobal[]>([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  const [jogoQuantidades, setJogoQuantidades] = useState<Record<string, number>>({});
  const [pedidosAtivos, setPedidosAtivos] = useState<Record<string, number>>({});
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showJogoModal, setShowJogoModal] = useState(false);
  const [selectedJogo, setSelectedJogo] = useState<JogoGlobal | null>(null);
  const [showComoFunciona, setShowComoFunciona] = useState(false);
  const [showAttendantPrompt, setShowAttendantPrompt] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successModalType, setSuccessModalType] = useState<'pedido' | 'chamada'>('pedido');
  const [showMesaModal, setShowMesaModal] = useState(false);
  const [mesaModalJogo, setMesaModalJogo] = useState<JogoGlobal | null>(null);
  const [mesaModalInput, setMesaModalInput] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ email: '', password: '', nome: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [currentMesa, setCurrentMesa] = useState('');
  const [editingMesa, setEditingMesa] = useState(false);

  useEffect(() => {
    loadRestaurante();
  }, [slug]);

  useEffect(() => {
    if (restaurante) {
      loadJogos();

      const jogosChannel = supabase
        .channel(`jogos_${restaurante.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'jogos_por_restaurante' }, () => {
          loadJogos();
        })
        .subscribe();

      const pedidosChannel = supabase
        .channel(`pedidos_${restaurante.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos', filter: `restaurante_id=eq.${restaurante.id}` }, (payload) => {
          if (payload.new?.status === 'Ativo' || payload.old?.status === 'Ativo') {
            loadJogos();
          }
        })
        .subscribe();

      return () => {
        jogosChannel.unsubscribe();
        pedidosChannel.unsubscribe();
      };
    }
  }, [restaurante]);

  useEffect(() => {
    if (categoriaFiltro === 'Todos') {
      setFilteredJogos(jogos);
    } else {
      setFilteredJogos(jogos.filter(j => j.categoria === categoriaFiltro));
    }
  }, [categoriaFiltro, jogos]);


  const loadRestaurante = async () => {
    const { data } = await supabase
      .from('restaurantes')
      .select('*')
      .eq('slug', slug)
      .eq('ativo', true)
      .single();

    if (data) setRestaurante(data);
  };

  const handleLogout = async () => {
    await logout();
  };

  const loadJogos = async () => {
    const { data: jogosPorRest } = await supabase
      .from('jogos_por_restaurante')
      .select('jogo_id, quantidade')
      .eq('restaurante_id', restaurante?.id)
      .eq('ativo', true);

    if (jogosPorRest) {
      const quantidades: Record<string, number> = {};
      jogosPorRest.forEach(j => {
        quantidades[j.jogo_id] = j.quantidade;
      });
      setJogoQuantidades(quantidades);

      const jogoIds = jogosPorRest.map(j => j.jogo_id);
      const { data: jogosData } = await supabase
        .from('jogos_globais')
        .select('*')
        .in('id', jogoIds)
        .order('nome');

      if (jogosData) setJogos(jogosData);

      loadPedidosAtivos(jogoIds);
    }
  };

  const loadPedidosAtivos = async (jogoIds: string[]) => {
    const { data: pedidos } = await supabase
      .from('pedidos')
      .select('jogo_id')
      .eq('restaurante_id', restaurante?.id)
      .eq('status', 'Ativo')
      .in('jogo_id', jogoIds);

    if (pedidos) {
      const contagem: Record<string, number> = {};
      jogoIds.forEach(id => contagem[id] = 0);
      pedidos.forEach(p => {
        contagem[p.jogo_id] = (contagem[p.jogo_id] || 0) + 1;
      });
      setPedidosAtivos(contagem);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await signIn(loginData.email, loginData.password);

    if (result.success) {
      setShowLoginModal(false);
      setLoginData({ email: '', password: '' });
    } else {
      setError(result.error || 'Email ou senha incorretos');
    }

    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!restaurante) {
      setError('Restaurante não encontrado');
      setLoading(false);
      return;
    }

    const result = await signUp(
      registerData.email,
      registerData.password,
      registerData.nome,
      restaurante.id
    );

    if (result.success) {
      setShowRegisterModal(false);
      setRegisterData({ email: '', password: '', nome: '' });
      setShowPassword(false);
      const loginResult = await signIn(registerData.email, registerData.password);
      if (loginResult.success) {
        setShowLoginModal(false);
      }
    } else {
      setError(result.error || 'Erro ao registrar. Tente novamente.');
    }

    setLoading(false);
  };

  const handlePedirJogo = async (jogo: JogoGlobal) => {
    if (!user || !registroUsuario) {
      setSelectedJogo(jogo);
      setShowJogoModal(false);
      setShowRegisterModal(true);
      return;
    }

    if (!currentMesa.trim()) {
      setMesaModalJogo(jogo);
      setMesaModalInput('');
      setShowMesaModal(true);
      return;
    }

    await supabase.from('pedidos').insert({
      restaurante_id: restaurante?.id,
      usuario_id: registroUsuario.id,
      jogo_id: jogo.id,
      mesa: currentMesa,
      nome_usuario: registroUsuario.nome,
      valor: jogo.preco,
      status: 'Solicitado'
    });

    setShowJogoModal(false);
    setSelectedJogo(null);
    setSuccessModalType('pedido');
    setShowSuccessModal(true);
  };

  const handleConfirmMesaModal = async () => {
    if (!mesaModalInput.trim()) {
      setError('Por favor, informe o número da mesa');
      return;
    }

    if (!mesaModalJogo || !registroUsuario) return;

    setCurrentMesa(mesaModalInput);

    await supabase.from('pedidos').insert({
      restaurante_id: restaurante?.id,
      usuario_id: registroUsuario.id,
      jogo_id: mesaModalJogo.id,
      mesa: mesaModalInput,
      nome_usuario: registroUsuario.nome,
      valor: mesaModalJogo.preco,
      status: 'Solicitado'
    });

    setShowMesaModal(false);
    setMesaModalJogo(null);
    setMesaModalInput('');
    setSuccessModalType('pedido');
    setShowSuccessModal(true);
  };

  const handleChamarAtendente = async () => {
    if (!user || !registroUsuario) {
      setShowAttendantPrompt(true);
      return;
    }

    if (!currentMesa.trim()) {
      setError('Por favor, informe o número da mesa');
      return;
    }

    await supabase.from('chamadas').insert({
      restaurante_id: restaurante?.id,
      usuario_id: registroUsuario.id,
      mesa: currentMesa,
      nome_usuario: registroUsuario.nome,
      status: 'Pendente'
    });

    setSuccessModalType('chamada');
    setShowSuccessModal(true);
  };

  const handleRegisterFromGame = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleRegister(e);
  };

  const handleChamarAtendentePosRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleRegister(e);
  };

  const isJogoDisponivel = (jogoId: string): boolean => {
    const quantidade = jogoQuantidades[jogoId] || 1;
    const pedidosAtivosCount = pedidosAtivos[jogoId] || 0;
    return pedidosAtivosCount < quantidade;
  };

  const categorias = ['Todos', ...Array.from(new Set(jogos.map(j => j.categoria)))];

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  if (!restaurante) {
    return <div className="min-h-screen flex items-center justify-center">Restaurante não encontrado</div>;
  }

  if (!user || !registroUsuario) {
    return (
      <>
        <PageHead
          title={`${restaurante.nome} - Casa do Ludo`}
          description={`Explore o catálogo de jogos de tabuleiro do ${restaurante.nome}. Peça seus jogos favoritos online!`}
          ogImage={restaurante.logo_url || '/casa_do_ludo.png'}
        />
        <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
          <Header restaurantLogo={restaurante.logo_url} />

          <div className="bg-[#EE2020] text-white py-8 sm:py-12">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 sm:mb-3">{restaurante.nome}</h1>
            <p className="text-base sm:text-lg text-white/95">Catálogo de Jogos de Tabuleiro</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 sm:py-16">
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-5 sm:p-8 border-t-4 border-[#EE2020]">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-2 text-center">Bem-vindo!</h2>
              <p className="text-sm sm:text-base text-gray-600 text-center mb-6 sm:mb-8">
                Para acessar o catálogo de jogos, você precisa se registrar
              </p>

              <form onSubmit={handleRegister}>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Seu Nome</label>
                    <input
                      type="text"
                      value={registerData.nome}
                      onChange={(e) => setRegisterData({ ...registerData, nome: e.target.value })}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Email</label>
                    <input
                      type="email"
                      value={registerData.email}
                      onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-800 mb-2">Criar Senha</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={registerData.password}
                        onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                        className="w-full px-4 py-3 pr-10 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-gray-600 hover:text-gray-800"
                        disabled={loading}
                      >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>
                </div>

                {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

                <Button type="submit" className="w-full mb-3" disabled={loading}>
                  {loading ? 'Registrando...' : 'Registrar'}
                </Button>
              </form>

              <button
                onClick={() => setShowLoginModal(true)}
                className="text-center text-sm text-gray-600 hover:text-[#EE2020] w-full transition-colors"
              >
                Já fez um registro? Faça seu login
              </button>
            </div>
          </div>
        </div>

        <Modal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} title="Login">
          <form onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Senha</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            <div className="mt-6">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowLoginModal(false);
                setShowForgotPassword(true);
              }}
              className="text-center text-sm text-gray-600 hover:text-[#EE2020] w-full mt-4"
            >
              Esqueci minha senha
            </button>
          </form>
        </Modal>

        <ForgotPasswordModal isOpen={showForgotPassword} onClose={() => setShowForgotPassword(false)} />
      </div>
      </>
    );
  }

  return (
    <>
      <PageHead
        title={`${restaurante.nome} - Casa do Ludo`}
        description={`Catálogo de jogos de tabuleiro do ${restaurante.nome}. Selecione seus jogos favoritos!`}
        ogImage={restaurante.logo_url || '/casa_do_ludo.png'}
      />
    <div className="min-h-screen bg-gray-50">
      <Header restaurantLogo={restaurante.logo_url} />

      <div className="bg-[#EE2020] text-white py-6 sm:py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">{restaurante.nome}</h1>
          <p className="text-base sm:text-lg">Catálogo de Jogos de Tabuleiro</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 sm:py-6">
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-3">
            {!registroUsuario ? (
              <div className="flex gap-2 sm:gap-3">
                <Button onClick={() => setShowComoFunciona(true)} variant="secondary" className="flex-1">
                  Como Funciona
                </Button>
                <Button onClick={() => setShowLoginModal(true)} className="flex-1">
                  Entrar
                </Button>
              </div>
            ) : (
              <div className="space-y-3 bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Usuário</p>
                    <p className="text-base sm:text-lg font-bold text-gray-800">{registroUsuario.nome}</p>
                  </div>
                  <Button onClick={handleLogout} variant="secondary" className="h-10">
                    <LogOut size={18} />
                  </Button>
                </div>

                <div className="border-t pt-3">
                  <p className="text-xs text-gray-500 mb-2">Número da Mesa</p>
                  {editingMesa ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={currentMesa}
                        onChange={(e) => setCurrentMesa(e.target.value)}
                        placeholder="Digite o número"
                        className="flex-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                        autoFocus
                      />
                      <button
                        onClick={() => setEditingMesa(false)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm min-h-10"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => {
                          setEditingMesa(false);
                          setCurrentMesa('');
                        }}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-medium text-sm min-h-10"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingMesa(true)}
                      className="w-full bg-gray-100 px-3 py-3 rounded-lg text-gray-700 font-medium hover:bg-gray-200 transition-all active:scale-95 text-sm sm:text-base"
                    >
                      {currentMesa ? `Mesa ${currentMesa}` : 'Informar Mesa'}
                    </button>
                  )}
                </div>

                <Button onClick={handleChamarAtendente} className="w-full">
                  <Phone size={20} className="mr-2" />
                  Chamar Atendente
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 mb-6 flex gap-2 sm:gap-3">
          <div className="bg-blue-600 text-white w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0">i</div>
          <div>
            <p className="text-blue-900 font-medium text-sm mb-1">Como funciona a devolução?</p>
            <p className="text-blue-800 text-xs sm:text-sm leading-relaxed">O jogo fica disponível enquanto você estiver no restaurante. Quando terminar de jogar, chame o atendente da Casa do Ludo para recolher o jogo e finalizarmos tudo.</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-3">Filtrar por Categoria</p>
          <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {categorias.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoriaFiltro(cat)}
                className={`px-3 sm:px-4 py-3 sm:py-2 rounded-lg transition-all whitespace-nowrap flex-shrink-0 text-sm sm:text-base font-medium min-h-10 sm:min-h-auto active:scale-95 ${
                  categoriaFiltro === cat
                    ? 'bg-[#EE2020] text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {filteredJogos.map((jogo) => {
            const disponivel = isJogoDisponivel(jogo.id);
            return (
            <div key={jogo.id} className={`bg-white rounded-lg shadow overflow-hidden transition-all flex flex-col ${disponivel ? 'hover:shadow-lg hover:-translate-y-1' : 'opacity-60'}`}>
              <div className={`h-32 sm:h-40 md:h-48 bg-gray-200 flex items-center justify-center flex-shrink-0 ${!disponivel && 'grayscale'}`}>
                {jogo.imagem_url ? (
                  <img src={jogo.imagem_url} alt={jogo.nome} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-400 text-xs sm:text-sm">Sem imagem</span>
                )}
              </div>
              <div className="p-3 sm:p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-sm sm:text-base md:text-lg mb-1 line-clamp-2 flex-grow">{jogo.nome}</h3>
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-600 mb-2">
                  <span className="flex items-center gap-0.5">
                    <Clock size={14} /> {jogo.categoria_duracao}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Users size={14} /> {jogo.jogadores}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Target size={14} /> {jogo.dificuldade}
                  </span>
                </div>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-[#EE2020] mb-3">R$ {jogo.preco.toFixed(2)}</p>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => {
                      setSelectedJogo(jogo);
                      setShowJogoModal(true);
                    }}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 sm:py-3 rounded-lg text-sm sm:text-base font-medium hover:bg-gray-300 transition-all active:scale-95 min-h-10"
                  >
                    Regras
                  </button>
                  <button
                    onClick={() => handlePedirJogo(jogo)}
                    disabled={!disponivel}
                    className={`flex-1 py-2 sm:py-3 rounded-lg transition-all text-sm sm:text-base font-medium min-h-10 active:scale-95 ${disponivel ? 'bg-[#EE2020] text-white hover:bg-[#cc1b1b]' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
                  >
                    {disponivel ? 'Pedir' : 'Indisponível'}
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} title="Login">
        <form onSubmit={handleLogin}>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent text-base sm:text-sm"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Senha</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent text-base sm:text-sm"
                required
                disabled={loading}
              />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
          <div className="mt-6 flex flex-col gap-2">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowLoginModal(false);
                setShowRegisterModal(true);
                setError('');
              }}
              className="w-full"
              disabled={loading}
            >
              Registrar
            </Button>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowLoginModal(false);
              setShowForgotPassword(true);
              setError('');
            }}
            className="w-full mt-3 text-sm text-gray-600 hover:text-[#EE2020] transition-colors"
            disabled={loading}
          >
            Esqueci minha senha
          </button>
        </form>
      </Modal>

      <Modal isOpen={showRegisterModal} onClose={() => setShowRegisterModal(false)} title={selectedJogo ? "Registrar para Pedir Jogo" : "Registrar"}>
        <form onSubmit={selectedJogo ? handleRegisterFromGame : handleRegister}>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">Seu Nome</label>
              <input
                type="text"
                value={registerData.nome}
                onChange={(e) => setRegisterData({ ...registerData, nome: e.target.value })}
                className="w-full px-4 py-3 text-base border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className="w-full px-4 py-3 text-base border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Criar Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  className="w-full px-4 py-3 pr-10 text-base border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-600 hover:text-gray-800"
                  disabled={loading}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
          <div className="mt-6 flex flex-col gap-2">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Registrando...' : (selectedJogo ? "Registrar e Pedir" : "Registrar")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => {
              setShowRegisterModal(false);
              setSelectedJogo(null);
              setError('');
            }} className="w-full" disabled={loading}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showJogoModal} onClose={() => {
        setShowJogoModal(false);
        setSelectedJogo(null);
      }} title={selectedJogo?.nome || ''}>
        {selectedJogo && (
          <div>
            {selectedJogo.video_url && (
              <div className="mb-4 aspect-video">
                <iframe
                  src={selectedJogo.video_url}
                  className="w-full h-full rounded"
                  allowFullScreen
                />
              </div>
            )}
            <p className="text-gray-700 mb-4">{selectedJogo.descricao}</p>
            <div className="flex items-center gap-4 text-sm mb-4">
              <span>⏱️ {selectedJogo.categoria_duracao}</span>
              <span>👥 {selectedJogo.jogadores}</span>
              <span>🎯 {selectedJogo.dificuldade}</span>
            </div>
            <p className="text-2xl font-bold text-[#EE2020] mb-6">R$ {selectedJogo.preco.toFixed(2)}</p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Número da Mesa</label>
              <input
                type="text"
                value={currentMesa}
                onChange={(e) => setCurrentMesa(e.target.value)}
                placeholder="Digite o número da sua mesa"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
              />
            </div>
            <Button onClick={() => handlePedirJogo(selectedJogo)} className="w-full">
              Entendi, Quero Pedir
            </Button>
          </div>
        )}
      </Modal>

      <Modal isOpen={showAttendantPrompt} onClose={() => setShowAttendantPrompt(false)} title="Chamar Atendente">
        <div>
          <p className="text-gray-700 mb-6">
            Para chamar um atendente, você precisa se registrar primeiro. Preencha seus dados abaixo:
          </p>
          <form onSubmit={handleChamarAtendentePosRegistro}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Seu Nome</label>
                <input
                  type="text"
                  value={registerData.nome}
                  onChange={(e) => setRegisterData({ ...registerData, nome: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Criar Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-600 hover:text-gray-800"
                    disabled={loading}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
            </div>
            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            <div className="mt-6 flex gap-3">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar e Chamar Atendente'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => {
                setShowAttendantPrompt(false);
                setError('');
              }} className="flex-1" disabled={loading}>
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal isOpen={showComoFunciona} onClose={() => setShowComoFunciona(false)} title="Como Funciona">
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="bg-[#EE2020] text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-bold mb-1">Escaneie o QR Code ou acesse o link</h3>
              <p className="text-gray-600">Você está aqui! Navegue pelo catálogo de jogos.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-[#EE2020] text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-bold mb-1">Escolha seu jogo</h3>
              <p className="text-gray-600">Veja as regras em vídeo e escolha o jogo ideal para o seu grupo.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-[#EE2020] text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="font-bold mb-1">Pague na entrega</h3>
              <p className="text-gray-600">O atendente levará o jogo. Pagamento via PIX ou cartão.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-[#EE2020] text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="font-bold mb-1">Divirta-se!</h3>
              <p className="text-gray-600">Aproveite o jogo com seu grupo e tenha uma experiência incrível.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-[#EE2020] text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
              5
            </div>
            <div>
              <h3 className="font-bold mb-1">Devolva o jogo</h3>
              <p className="text-gray-600">Quando terminar de jogar, chame o atendente da Casa do Ludo para recolher o jogo e finalizarmos tudo.</p>
            </div>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showMesaModal} onClose={() => {
        setShowMesaModal(false);
        setMesaModalJogo(null);
        setMesaModalInput('');
        setError('');
      }} title="Qual é o número da sua mesa?">
        <div>
          <p className="text-gray-700 mb-4">
            Informe o número da mesa para que possamos entrar em contato com você quando o jogo chegar.
          </p>
          <div className="mb-6">
            <input
              type="text"
              value={mesaModalInput}
              onChange={(e) => setMesaModalInput(e.target.value)}
              placeholder="Ex: 5, A3, Mesa 12"
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
              autoFocus
            />
          </div>
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          <div className="flex gap-3">
            <Button onClick={handleConfirmMesaModal} className="flex-1">
              Confirmar Mesa
            </Button>
            <Button variant="secondary" onClick={() => {
              setShowMesaModal(false);
              setMesaModalJogo(null);
              setMesaModalInput('');
              setError('');
            }} className="flex-1">
              Cancelar
            </Button>
          </div>
        </div>
      </Modal>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        type={successModalType}
      />

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </div>
    </>
  );
}
