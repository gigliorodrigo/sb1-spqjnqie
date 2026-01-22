import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Link as LinkIcon } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { Restaurante } from '../../../types';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';

export function RestaurantesSection() {
  const [restaurantes, setRestaurantes] = useState<Restaurante[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nome: '', slug: '', logo_url: '', ativo: true });

  useEffect(() => {
    loadRestaurantes();
  }, []);

  const loadRestaurantes = async () => {
    const { data } = await supabase.from('restaurantes').select('*').order('created_at', { ascending: false });
    if (data) setRestaurantes(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await supabase.from('restaurantes').update(formData).eq('id', editingId);
    } else {
      await supabase.from('restaurantes').insert(formData);
    }
    setIsModalOpen(false);
    setFormData({ nome: '', slug: '', logo_url: '', ativo: true });
    setEditingId(null);
    loadRestaurantes();
  };

  const handleEdit = (restaurante: Restaurante) => {
    setFormData({ nome: restaurante.nome, slug: restaurante.slug, logo_url: restaurante.logo_url, ativo: restaurante.ativo });
    setEditingId(restaurante.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este restaurante?')) {
      await supabase.from('restaurantes').delete().eq('id', id);
      loadRestaurantes();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Restaurantes</h1>
        <Button onClick={() => { setIsModalOpen(true); setEditingId(null); setFormData({ nome: '', slug: '', logo_url: '', ativo: true }); }}>
          <Plus size={20} className="mr-2" />
          Novo Restaurante
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Nome</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Slug</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            {restaurantes.map((rest) => (
              <tr key={rest.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4">{rest.nome}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span>/{rest.slug}</span>
                    <a href={`/${rest.slug}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                      <LinkIcon size={16} />
                    </a>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs ${rest.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {rest.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(rest)} className="text-blue-600 hover:text-blue-800 mr-3">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(rest.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Editar Restaurante' : 'Novo Restaurante'}>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nome</label>
              <input
                type="text"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Slug (URL)</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">URL do Logo</label>
              <input
                type="text"
                value={formData.logo_url}
                onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.ativo}
                onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                className="mr-2"
              />
              <label className="text-sm font-medium">Ativo</label>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <Button type="submit" className="flex-1">Salvar</Button>
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">Cancelar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
