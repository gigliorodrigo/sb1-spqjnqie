import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { Pedido, Chamada, JogoGlobal, Restaurante } from '../../../types';
import { Trash2, Bell } from 'lucide-react';

export function PedidosSection() {
  const [pedidos, setPedidos] = useState<(Pedido & { jogo?: JogoGlobal; restaurante?: Restaurante })[]>([]);
  const [chamadas, setChamadas] = useState<(Chamada & { restaurante?: Restaurante })[]>([]);
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [filtroRestaurante, setFiltroRestaurante] = useState('');
  const [activeTab, setActiveTab] = useState<'solicitados' | 'ativos' | 'devolvidos'>('solicitados');
  const [lastPedidoCount, setLastPedidoCount] = useState(0);
  const [lastChamadaCount, setLastChamadaCount] = useState(0);

  useEffect(() => {
    loadRestaurantes();
    loadPedidos();
    loadChamadas();

    const pedidosChannel = supabase
      .channel('pedidos_realtime_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'pedidos'
      }, () => {
        loadPedidos();
      })
      .subscribe();

    const chamadasChannel = supabase
      .channel('chamadas_realtime_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chamadas'
      }, () => {
        loadChamadas();
      })
      .subscribe();

    return () => {
      pedidosChannel.unsubscribe();
      chamadasChannel.unsubscribe();
    };
  }, []);

  const loadRestaurantes = async () => {
    const { data } = await supabase
      .from('restaurantes')
      .select('*')
      .eq('ativo', true);

    if (data) setRestaurantes(data);
  };

  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGWm98OScTgwOUKnn77RhGwU7k9r0yXcpBSh+zPLaizsKHGS57OihUBELTKXh8bllHAU2jdXwz38yChxju+znm08PC1Cn4e+zYBoGPJPY88p3KwUofsvy2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs56NODwxPqOLusWAZBj+U2/PJdikFKH7M8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OejTg8MTajh77FgGQY/lNvzyXYpBSh+zPLaizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLZizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLZizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLZizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLZizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLZizsKHGS57OihUBEMTKXh8bllHAU2jdXwz38yCh1iuuznm04QDU6o4e+xYBkGP5Tb88l2KQUofsry2Ys7ChxkuezooVARDEyl4fG5ZRwFNo3V8M9/MgodYrrs55tOEA1OqOHvsWAZBj+U2/PJdikFKH7K8tmLOwocZLns6KFQEQxMpeHxuWUcBTaN1fDPfzIKHWK67OebThANTqjh77FgGQY/lNvzyXYpBSh+yvLQ==');
    audio.play().catch(() => {});
  };

  const loadPedidos = async () => {
    const { data: pedidosData } = await supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (pedidosData) {
      const { data: jogos } = await supabase.from('jogos_globais').select('*');
      const { data: restaurantes } = await supabase.from('restaurantes').select('*');

      const pedidosComDados = pedidosData.map(pedido => ({
        ...pedido,
        jogo: jogos?.find(j => j.id === pedido.jogo_id),
        restaurante: restaurantes?.find(r => r.id === pedido.restaurante_id)
      }));

      const solicitadosCount = pedidosComDados.filter(p => p.status === 'Solicitado').length;
      if (solicitadosCount > lastPedidoCount) {
        playNotificationSound();
      }
      setLastPedidoCount(solicitadosCount);

      setPedidos(pedidosComDados);
    }
  };

  const loadChamadas = async () => {
    const { data: chamadasData } = await supabase
      .from('chamadas')
      .select('*')
      .eq('status', 'Pendente')
      .order('created_at', { ascending: false });

    if (chamadasData) {
      const { data: restaurantes } = await supabase.from('restaurantes').select('*');

      const chamadasComDados = chamadasData.map(chamada => ({
        ...chamada,
        restaurante: restaurantes?.find(r => r.id === chamada.restaurante_id)
      }));

      if (chamadasComDados.length > lastChamadaCount) {
        playNotificationSound();
      }
      setLastChamadaCount(chamadasComDados.length);

      setChamadas(chamadasComDados);
    }
  };

  const updatePedidoStatus = async (id: string, status: string) => {
    await supabase.from('pedidos').update({ status }).eq('id', id);
    loadPedidos();
  };

  const deletePedido = async (id: string) => {
    if (confirm('Deseja realmente excluir este pedido?')) {
      await supabase.from('pedidos').delete().eq('id', id);
      loadPedidos();
    }
  };

  const atenderChamada = async (id: string) => {
    await supabase.from('chamadas').update({ status: 'Atendido' }).eq('id', id);
    loadChamadas();
  };

  const deleteChamada = async (id: string) => {
    await supabase.from('chamadas').delete().eq('id', id);
    loadChamadas();
  };

  const getTempoDecorrido = (horario: string) => {
    const diff = Date.now() - new Date(horario).getTime();
    const minutos = Math.floor(diff / 60000);
    return minutos < 1 ? 'Agora' : `${minutos}min`;
  };

  const pedidosFiltrados = filtroRestaurante
    ? pedidos.filter(p => p.restaurante_id === filtroRestaurante)
    : pedidos;

  const chamadaFiltradas = filtroRestaurante
    ? chamadas.filter(c => c.restaurante_id === filtroRestaurante)
    : chamadas;

  const pedidosSolicitados = pedidosFiltrados.filter(p => p.status === 'Solicitado');
  const pedidosAtivos = pedidosFiltrados.filter(p => p.status === 'Ativo');
  const pedidosDevolvidos = pedidosFiltrados.filter(p => p.status === 'Devolvido');

  const statusConfig: Record<string, { color: string; bgColor: string }> = {
    'Solicitado': { color: 'text-orange-700', bgColor: 'bg-orange-100' },
    'Ativo': { color: 'text-blue-700', bgColor: 'bg-blue-100' },
    'Devolvido': { color: 'text-green-700', bgColor: 'bg-green-100' },
    'Engano': { color: 'text-red-700', bgColor: 'bg-red-100' }
  };

  const renderTable = (pedidosList: typeof pedidos, status: string) => (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tempo</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Mesa</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Usuário</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Restaurante</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Jogo</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Valor</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
          </tr>
        </thead>
        <tbody>
          {pedidosList.map((pedido) => (
            <tr key={pedido.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3 text-sm">{getTempoDecorrido(pedido.created_at)}</td>
              <td className="px-4 py-3 text-sm font-medium">{pedido.mesa}</td>
              <td className="px-4 py-3 text-sm">{pedido.nome_usuario}</td>
              <td className="px-4 py-3 text-sm">{pedido.restaurante?.nome}</td>
              <td className="px-4 py-3 text-sm">{pedido.jogo?.nome}</td>
              <td className="px-4 py-3 text-sm font-bold">R$ {pedido.valor.toFixed(2)}</td>
              <td className="px-4 py-3 text-right">
                <div className="flex gap-2 justify-end">
                  <select
                    value={pedido.status}
                    onChange={(e) => updatePedidoStatus(pedido.id, e.target.value)}
                    className={`px-2 py-1 rounded text-sm font-medium border-0 ${statusConfig[pedido.status]?.bgColor} ${statusConfig[pedido.status]?.color}`}
                  >
                    <option value="Solicitado">Solicitado</option>
                    <option value="Ativo">Ativo</option>
                    <option value="Devolvido">Devolvido</option>
                    <option value="Engano">Engano</option>
                  </select>
                  <button
                    onClick={() => deletePedido(pedido.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pedidosList.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          Nenhum pedido neste status
        </div>
      )}
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pedidos em Tempo Real</h1>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por Restaurante</label>
        <select
          value={filtroRestaurante}
          onChange={(e) => setFiltroRestaurante(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#EE2020] focus:border-transparent"
        >
          <option value="">Todos os Restaurantes</option>
          {restaurantes.map(rest => (
            <option key={rest.id} value={rest.id}>{rest.nome}</option>
          ))}
        </select>
      </div>

      {chamadaFiltradas.length > 0 && (
        <div className="bg-blue-50 border-2 border-blue-400 rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
              <Bell className="text-blue-600 relative" size={24} />
            </div>
            <h2 className="text-xl font-bold text-blue-800">
              Chamadas de Atendente - URGENTE ({chamadaFiltradas.length})
            </h2>
          </div>
          <div className="space-y-3">
            {chamadaFiltradas.map((chamada) => (
              <div key={chamada.id} className="bg-white p-4 rounded-lg flex items-center justify-between shadow hover:shadow-md transition-shadow border-l-4 border-blue-500">
                <div>
                  <p className="font-bold text-lg">{chamada.nome_usuario} - Mesa {chamada.mesa}</p>
                  <p className="text-sm text-gray-600">{chamada.restaurante?.nome}</p>
                  <p className="text-sm font-semibold text-blue-600">{getTempoDecorrido(chamada.created_at)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => atenderChamada(chamada.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors font-semibold"
                  >
                    Atendido
                  </button>
                  <button
                    onClick={() => deleteChamada(chamada.id)}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pedidosSolicitados.length > 0 && (
        <div className="bg-orange-50 border-2 border-orange-400 rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-75"></div>
              <Bell className="text-orange-600 relative" size={24} />
            </div>
            <h2 className="text-xl font-bold text-orange-800">
              Pedidos Solicitados ({pedidosSolicitados.length})
            </h2>
          </div>
          {renderTable(pedidosSolicitados, 'Solicitado')}
        </div>
      )}

      <div className="mb-6">
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('ativos')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'ativos'
                ? 'border-[#EE2020] text-[#EE2020]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Pedidos Ativos ({pedidosAtivos.length})
          </button>
          <button
            onClick={() => setActiveTab('devolvidos')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'devolvidos'
                ? 'border-[#EE2020] text-[#EE2020]'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Pedidos Devolvidos ({pedidosDevolvidos.length})
          </button>
        </div>
      </div>

      {activeTab === 'ativos' && renderTable(pedidosAtivos, 'Ativo')}
      {activeTab === 'devolvidos' && renderTable(pedidosDevolvidos, 'Devolvido')}
    </div>
  );
}
