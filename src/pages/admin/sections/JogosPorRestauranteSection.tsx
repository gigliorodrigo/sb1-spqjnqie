import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Restaurante, JogoGlobal } from '../../../types';

export function JogosPorRestauranteSection() {
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [jogosGlobais, setJogosGlobais] = useState<JogoGlobal[]>([]);
  const [selectedRestaurante, setSelectedRestaurante] = useState<string>('');
  const [jogosAtivos, setJogosAtivos] = useState<Set<string>>(new Set());
  const [jogoQuantidades, setJogoQuantidades] = useState<Record<string, number>>({});
  const [editingQuantidade, setEditingQuantidade] = useState<string | null>(null);

  useEffect(() => {
    loadRestaurantes();
    loadJogosGlobais();
  }, []);

  useEffect(() => {
    if (selectedRestaurante) {
      loadJogosDoRestaurante();
    }
  }, [selectedRestaurante]);

  const loadRestaurantes = async () => {
    const { data } = await supabase.from('restaurantes').select('*').order('nome');
    if (data) setRestaurantes(data);
  };

  const loadJogosGlobais = async () => {
    const { data } = await supabase.from('jogos_globais').select('*').order('nome');
    if (data) setJogosGlobais(data);
  };

  const loadJogosDoRestaurante = async () => {
    const { data } = await supabase
      .from('jogos_por_restaurante')
      .select('jogo_id, quantidade')
      .eq('restaurante_id', selectedRestaurante)
      .eq('ativo', true);

    if (data) {
      setJogosAtivos(new Set(data.map(j => j.jogo_id)));
      const quantidades: Record<string, number> = {};
      data.forEach(j => {
        quantidades[j.jogo_id] = j.quantidade;
      });
      setJogoQuantidades(quantidades);
    }
  };

  const toggleJogo = async (jogoId: string) => {
    const isAtivo = jogosAtivos.has(jogoId);

    if (isAtivo) {
      await supabase
        .from('jogos_por_restaurante')
        .delete()
        .eq('restaurante_id', selectedRestaurante)
        .eq('jogo_id', jogoId);

      setJogosAtivos(prev => {
        const newSet = new Set(prev);
        newSet.delete(jogoId);
        return newSet;
      });

      setJogoQuantidades(prev => {
        const newQty = { ...prev };
        delete newQty[jogoId];
        return newQty;
      });
    } else {
      await supabase
        .from('jogos_por_restaurante')
        .insert({ restaurante_id: selectedRestaurante, jogo_id: jogoId, ativo: true, quantidade: 1 });

      setJogosAtivos(prev => new Set(prev).add(jogoId));
      setJogoQuantidades(prev => ({ ...prev, [jogoId]: 1 }));
    }
  };

  const updateQuantidade = async (jogoId: string, novaQuantidade: number) => {
    if (novaQuantidade < 1) return;

    await supabase
      .from('jogos_por_restaurante')
      .update({ quantidade: novaQuantidade })
      .eq('restaurante_id', selectedRestaurante)
      .eq('jogo_id', jogoId);

    setJogoQuantidades(prev => ({ ...prev, [jogoId]: novaQuantidade }));
    setEditingQuantidade(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Jogos por Restaurante</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <label className="block text-sm font-medium mb-2">Selecione o Restaurante</label>
        <select
          value={selectedRestaurante}
          onChange={(e) => setSelectedRestaurante(e.target.value)}
          className="w-full max-w-md px-4 py-2 border rounded-lg"
        >
          <option value="">Selecione...</option>
          {restaurantes.map(rest => (
            <option key={rest.id} value={rest.id}>{rest.nome}</option>
          ))}
        </select>
      </div>

      {selectedRestaurante && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jogosGlobais.map((jogo) => {
            const isAtivo = jogosAtivos.has(jogo.id);
            return (
              <div key={jogo.id} className={`bg-white rounded-lg shadow overflow-hidden ${isAtivo ? 'ring-2 ring-[#EE2020]' : ''}`}>
                <div className="h-40 bg-gray-200 flex items-center justify-center">
                  {jogo.imagem_url ? (
                    <img src={jogo.imagem_url} alt={jogo.nome} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400">Sem imagem</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold mb-2">{jogo.nome}</h3>
                  <p className="text-sm text-gray-600 mb-3">{jogo.categoria}</p>
                  {isAtivo && (
                    <div className="mb-3 pb-3 border-b">
                      <label className="text-sm font-medium block mb-1">Quantidade Disponível</label>
                      {editingQuantidade === jogo.id ? (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={jogoQuantidades[jogo.id] || 1}
                            onChange={(e) => setJogoQuantidades(prev => ({ ...prev, [jogo.id]: parseInt(e.target.value) || 1 }))}
                            className="flex-1 px-2 py-1 border rounded text-sm"
                            autoFocus
                          />
                          <button
                            onClick={() => updateQuantidade(jogo.id, jogoQuantidades[jogo.id] || 1)}
                            className="px-2 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setEditingQuantidade(null)}
                            className="px-2 py-1 bg-gray-300 text-gray-700 text-sm rounded hover:bg-gray-400"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setEditingQuantidade(jogo.id)}
                          className="w-full px-2 py-1 bg-blue-50 text-blue-700 text-sm rounded hover:bg-blue-100 border border-blue-200"
                        >
                          {jogoQuantidades[jogo.id] || 1} jogo(s) disponível(is)
                        </button>
                      )}
                    </div>
                  )}
                  <button
                    onClick={() => toggleJogo(jogo.id)}
                    className={`w-full py-2 rounded font-medium ${
                      isAtivo
                        ? 'bg-[#EE2020] text-white hover:bg-[#cc1b1b]'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                    }`}
                  >
                    {isAtivo ? 'Ativo' : 'Inativo'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
