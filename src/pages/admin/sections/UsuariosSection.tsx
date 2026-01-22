import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { RegistroUsuario, Restaurante } from '../../../types';
import { Edit, Trash2, Save, X } from 'lucide-react';
import { Button } from '../../../components/Button';

export function UsuariosSection() {
  const [usuarios, setUsuarios] = useState<(RegistroUsuario & { restaurante?: Restaurante })[]>([]);
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [filtroRestaurante, setFiltroRestaurante] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<RegistroUsuario>>({});

  useEffect(() => {
    loadRestaurantes();
    loadUsuarios();

    const usuariosChannel = supabase
      .channel('usuarios_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'registros_usuarios' }, () => {
        loadUsuarios();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'registros_usuarios' }, () => {
        loadUsuarios();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'registros_usuarios' }, () => {
        loadUsuarios();
      })
      .subscribe();

    return () => {
      usuariosChannel.unsubscribe();
    };
  }, []);

  const loadRestaurantes = async () => {
    const { data } = await supabase
      .from('restaurantes')
      .select('*')
      .eq('ativo', true);

    if (data) setRestaurantes(data);
  };

  const loadUsuarios = async () => {
    const { data: usuariosData } = await supabase
      .from('registros_usuarios')
      .select('*')
      .eq('is_admin', false)
      .order('created_at', { ascending: false });

    if (usuariosData) {
      const { data: restaurantesData } = await supabase.from('restaurantes').select('*');

      const usuariosComDados = usuariosData.map(usuario => ({
        ...usuario,
        restaurante: restaurantesData?.find(r => r.id === usuario.restaurante_id)
      }));

      setUsuarios(usuariosComDados);
    }
  };

  const handleEdit = (usuario: RegistroUsuario & { restaurante?: Restaurante }) => {
    setEditingId(usuario.id);
    setEditData(usuario);
  };

  const handleSave = async () => {
    if (!editingId) return;

    await supabase
      .from('registros_usuarios')
      .update({
        nome: editData.nome,
        mesa: editData.mesa,
        senha: editData.senha
      })
      .eq('id', editingId);

    setEditingId(null);
    loadUsuarios();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este usuário? Seus pedidos serão mantidos no histórico.')) {
      await supabase.from('registros_usuarios').delete().eq('id', id);
      loadUsuarios();
    }
  };

  const usuariosFiltrados = filtroRestaurante
    ? usuarios.filter(u => u.restaurante_id === filtroRestaurante)
    : usuarios;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Gerenciamento de Usuários</h1>

      <div className="mb-6 flex gap-4">
        <div className="flex-1">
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
        <div className="flex items-end">
          <Button variant="secondary" onClick={loadUsuarios}>
            Atualizar
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nome</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Mesa</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Restaurante</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Senha</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Registrado em</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.map((usuario) => (
              <tr key={usuario.id} className="border-b hover:bg-gray-50">
                {editingId === usuario.id ? (
                  <>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="text"
                        value={editData.nome || ''}
                        onChange={(e) => setEditData({ ...editData, nome: e.target.value })}
                        className="w-full px-2 py-1 border rounded"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="text"
                        value={editData.mesa || ''}
                        onChange={(e) => setEditData({ ...editData, mesa: e.target.value })}
                        className="w-full px-2 py-1 border rounded"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">{usuario.restaurante?.nome}</td>
                    <td className="px-4 py-3 text-sm">
                      <input
                        type="password"
                        value={editData.senha || ''}
                        onChange={(e) => setEditData({ ...editData, senha: e.target.value })}
                        className="w-full px-2 py-1 border rounded"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(usuario.created_at || '').toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={handleSave}
                          className="text-green-600 hover:text-green-800 p-1"
                          title="Salvar"
                        >
                          <Save size={18} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-600 hover:text-gray-800 p-1"
                          title="Cancelar"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-sm font-medium">{usuario.nome}</td>
                    <td className="px-4 py-3 text-sm">{usuario.mesa}</td>
                    <td className="px-4 py-3 text-sm">{usuario.restaurante?.nome}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">••••••••</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(usuario.created_at || '').toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleEdit(usuario)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(usuario.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Remover"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {usuariosFiltrados.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            Nenhum usuário encontrado
          </div>
        )}
      </div>
    </div>
  );
}
