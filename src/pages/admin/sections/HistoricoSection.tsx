import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Pedido, JogoGlobal, Restaurante } from '../../../types';
import { Trash2 } from 'lucide-react';

interface RelatorioData {
  data: string;
  total: number;
  quantidade: number;
  pedidosPorStatus: Record<string, number>;
}

export function HistoricoSection() {
  const [pedidos, setPedidos] = useState<(Pedido & { jogo?: JogoGlobal; restaurante?: Restaurante })[]>([]);
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [filtroRestaurante, setFiltroRestaurante] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [relatorios, setRelatorios] = useState<RelatorioData[]>([]);
  const [activeTab, setActiveTab] = useState<'tabela' | 'relatorio'>('tabela');

  useEffect(() => {
    loadRestaurantes();
    loadPedidos();
  }, [filtroRestaurante, filtroStatus]);

  const loadRestaurantes = async () => {
    const { data } = await supabase.from('restaurantes').select('*').order('nome');
    if (data) setRestaurantes(data);
  };

  const loadPedidos = async () => {
    let query = supabase.from('pedidos').select('*').order('created_at', { ascending: false });

    if (filtroRestaurante) {
      query = query.eq('restaurante_id', filtroRestaurante);
    }
    if (filtroStatus) {
      query = query.eq('status', filtroStatus);
    }

    const { data: pedidosData } = await query;

    if (pedidosData) {
      const { data: jogos } = await supabase.from('jogos_globais').select('*');
      const { data: rests } = await supabase.from('restaurantes').select('*');

      const pedidosComDados = pedidosData.map(pedido => ({
        ...pedido,
        jogo: jogos?.find(j => j.id === pedido.jogo_id),
        restaurante: rests?.find(r => r.id === pedido.restaurante_id)
      }));

      setPedidos(pedidosComDados);
      gerarRelatorio(pedidosComDados);
    }
  };

  const gerarRelatorio = (pedidosData: typeof pedidos) => {
    const relatorioMap: Record<string, RelatorioData> = {};

    pedidosData.forEach(pedido => {
      const data = new Date(pedido.created_at).toLocaleDateString('pt-BR');

      if (!relatorioMap[data]) {
        relatorioMap[data] = {
          data,
          total: 0,
          quantidade: 0,
          pedidosPorStatus: {
            'Solicitado': 0,
            'Ativo': 0,
            'Devolvido': 0,
            'Engano': 0
          }
        };
      }

      relatorioMap[data].total += pedido.valor;
      relatorioMap[data].quantidade += 1;
      relatorioMap[data].pedidosPorStatus[pedido.status]++;
    });

    const relatoriosOrdenados = Object.values(relatorioMap).sort((a, b) =>
      new Date(b.data).getTime() - new Date(a.data).getTime()
    );

    setRelatorios(relatoriosOrdenados);
  };

  const deletePedido = async (id: string) => {
    if (confirm('Deseja realmente excluir este pedido do histórico?')) {
      await supabase.from('pedidos').delete().eq('id', id);
      loadPedidos();
    }
  };

  const totalValor = pedidos.reduce((sum, p) => sum + p.valor, 0);
  const relatorioTotal = relatorios.reduce((sum, r) => sum + r.total, 0);

  const statusLabels: Record<string, string> = {
    'Solicitado': 'Solicitados',
    'Ativo': 'Ativos',
    'Devolvido': 'Devolvidos',
    'Engano': 'Enganos'
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Histórico de Pedidos</h1>

      <div className="mb-6">
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('tabela')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'tabela'
                ? 'border-[#EE2020] text-[#EE2020]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Tabela de Pedidos
          </button>
          <button
            onClick={() => setActiveTab('relatorio')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'relatorio'
                ? 'border-[#EE2020] text-[#EE2020]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Relatório Diário
          </button>
        </div>
      </div>

      {activeTab === 'tabela' && (
        <>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Filtrar por Restaurante</label>
                <select
                  value={filtroRestaurante}
                  onChange={(e) => setFiltroRestaurante(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Todos</option>
                  {restaurantes.map(rest => (
                    <option key={rest.id} value={rest.id}>{rest.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Filtrar por Status</label>
                <select
                  value={filtroStatus}
                  onChange={(e) => setFiltroStatus(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Todos</option>
                  <option value="Solicitado">Solicitado</option>
                  <option value="Ativo">Ativo</option>
                  <option value="Devolvido">Devolvido</option>
                  <option value="Engano">Engano</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Total Encontrado</label>
                <div className="text-2xl font-bold text-[#EE2020]">
                  R$ {totalValor.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Data/Hora</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Mesa</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Usuário</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Restaurante</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Jogo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Valor</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => (
                  <tr key={pedido.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      {new Date(pedido.created_at).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-sm">{pedido.mesa}</td>
                    <td className="px-4 py-3 text-sm">{pedido.nome_usuario}</td>
                    <td className="px-4 py-3 text-sm">{pedido.restaurante?.nome}</td>
                    <td className="px-4 py-3 text-sm">{pedido.jogo?.nome}</td>
                    <td className="px-4 py-3 text-sm">R$ {pedido.valor.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded text-white text-xs bg-gray-600">
                        {pedido.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => deletePedido(pedido.id)} className="text-red-600 hover:text-red-800">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pedidos.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Nenhum pedido encontrado
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'relatorio' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#EE2020] to-[#cc1b1b] rounded-lg shadow p-6 text-white">
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm opacity-90">Total de Pedidos</p>
                <p className="text-3xl font-bold">{pedidos.length}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Valor Total</p>
                <p className="text-3xl font-bold">R$ {relatorioTotal.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Dias Registrados</p>
                <p className="text-3xl font-bold">{relatorios.length}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Ticket Médio</p>
                <p className="text-3xl font-bold">R$ {pedidos.length > 0 ? (relatorioTotal / pedidos.length).toFixed(2) : '0.00'}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6">
            {relatorios.map((relatorio) => (
              <div key={relatorio.data} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-800">{relatorio.data}</h3>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total do dia</p>
                      <p className="text-2xl font-bold text-[#EE2020]">R$ {relatorio.total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 grid md:grid-cols-4 gap-4">
                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <p className="text-sm text-orange-700 font-medium">Solicitados</p>
                    <p className="text-2xl font-bold text-orange-600">{relatorio.pedidosPorStatus['Solicitado']}</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-blue-700 font-medium">Ativos</p>
                    <p className="text-2xl font-bold text-blue-600">{relatorio.pedidosPorStatus['Ativo']}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <p className="text-sm text-green-700 font-medium">Devolvidos</p>
                    <p className="text-2xl font-bold text-green-600">{relatorio.pedidosPorStatus['Devolvido']}</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                    <p className="text-sm text-red-700 font-medium">Enganos</p>
                    <p className="text-2xl font-bold text-red-600">{relatorio.pedidosPorStatus['Engano']}</p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t bg-gray-50">
                  <p className="text-sm text-gray-600">
                    Total de <span className="font-bold text-gray-800">{relatorio.quantidade}</span> pedido(s) neste dia
                  </p>
                </div>
              </div>
            ))}
          </div>

          {relatorios.length === 0 && (
            <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
              Nenhum dado para gerar relatório
            </div>
          )}
        </div>
      )}
    </div>
  );
}
