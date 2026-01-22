import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { JogoGlobal } from '../../../types';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';

interface Categoria {
  id: string;
  nome: string;
}

export function JogosGlobaisSection() {
  const [jogos, setJogos] = useState<JogoGlobal[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategorias, setSelectedCategorias] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [formData, setFormData] = useState({
    nome: '', preco: 0, imagem_url: '', categoria_duracao: 'Médio' as const, dificuldade: 'Fácil',
    jogadores: '2-4', descricao: '', video_url: '', categoria: 'Party'
  });

  useEffect(() => {
    loadCategorias();
    loadJogos();
  }, []);

  const loadCategorias = async () => {
    const { data } = await supabase.from('categorias').select('*').order('nome');
    if (data) setCategorias(data);
  };

  const loadJogos = async () => {
    const { data } = await supabase.from('jogos_globais').select('*').order('created_at', { ascending: false });
    if (data) setJogos(data);
  };

  const handleAddCategory = async () => {
    if (!newCategoryInput.trim()) return;
    const categoryName = newCategoryInput.trim();

    const { data: existing } = await supabase.from('categorias').select('id').eq('nome', categoryName).maybeSingle();

    if (existing) {
      if (!selectedCategorias.includes(existing.id)) {
        setSelectedCategorias([...selectedCategorias, existing.id]);
      }
    } else {
      const { data: newCat } = await supabase.from('categorias').insert({ nome: categoryName }).select().single();
      if (newCat) {
        setCategorias([...categorias, newCat]);
        setSelectedCategorias([...selectedCategorias, newCat.id]);
      }
    }
    setNewCategoryInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let jogoId: string;
    if (editingId) {
      await supabase.from('jogos_globais').update(formData).eq('id', editingId);
      jogoId = editingId;
    } else {
      const { data: newJogo } = await supabase.from('jogos_globais').insert(formData).select().single();
      if (!newJogo) return;
      jogoId = newJogo.id;
    }

    await supabase.from('jogo_categorias').delete().eq('jogo_id', jogoId);

    for (const categoryId of selectedCategorias) {
      await supabase.from('jogo_categorias').insert({ jogo_id: jogoId, categoria_id: categoryId });
    }

    setIsModalOpen(false);
    resetForm();
    loadJogos();
  };

  const resetForm = () => {
    setFormData({ nome: '', preco: 0, imagem_url: '', categoria_duracao: 'Médio', dificuldade: 'Fácil', jogadores: '2-4', descricao: '', video_url: '', categoria: 'Party' });
    setSelectedCategorias([]);
    setNewCategoryInput('');
    setEditingId(null);
  };

  const handleEdit = (jogo: JogoGlobal) => {
    setFormData({
      nome: jogo.nome, preco: jogo.preco, imagem_url: jogo.imagem_url, categoria_duracao: jogo.categoria_duracao,
      dificuldade: jogo.dificuldade, jogadores: jogo.jogadores, descricao: jogo.descricao,
      video_url: jogo.video_url, categoria: jogo.categoria
    });
    setEditingId(jogo.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este jogo?')) {
      await supabase.from('jogos_globais').delete().eq('id', id);
      loadJogos();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Catálogo Global de Jogos</h1>
        <Button onClick={() => { setIsModalOpen(true); resetForm(); }}>
          <Plus size={20} className="mr-2" />
          Novo Jogo
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jogos.map((jogo) => (
          <div key={jogo.id} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="h-48 bg-gray-200 flex items-center justify-center">
              {jogo.imagem_url ? (
                <img src={jogo.imagem_url} alt={jogo.nome} className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400">Sem imagem</span>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg mb-2">{jogo.nome}</h3>
              <p className="text-sm text-gray-600 mb-2">{jogo.categoria}</p>
              <div className="flex items-center gap-4 text-sm mb-4">
                <span>⏱️ {jogo.categoria_duracao}</span>
                <span>👥 {jogo.jogadores}</span>
                <span>🎯 {jogo.dificuldade}</span>
              </div>
              <p className="text-lg font-bold text-[#EE2020] mb-4">R$ {jogo.preco.toFixed(2)}</p>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(jogo)} className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                  Editar
                </button>
                <button onClick={() => handleDelete(jogo.id)} className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700">
                  Excluir
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Editar Jogo' : 'Novo Jogo'}>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div>
              <label className="block text-sm font-medium mb-2">Nome</label>
              <input type="text" value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Preço (R$)</label>
                <input type="number" step="0.01" value={formData.preco} onChange={(e) => setFormData({ ...formData, preco: parseFloat(e.target.value) })} className="w-full px-4 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Duração</label>
                <select value={formData.categoria_duracao} onChange={(e) => setFormData({ ...formData, categoria_duracao: e.target.value as 'Rápido' | 'Médio' | 'Longo' })} className="w-full px-4 py-2 border rounded-lg" required>
                  <option value="Rápido">Rápido</option>
                  <option value="Médio">Médio</option>
                  <option value="Longo">Longo</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Categorias</label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="Escrever nova categoria"
                    className="flex-1 px-4 py-2 border rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm min-h-10"
                  >
                    Adicionar
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-lg">
                  {selectedCategorias.length > 0 ? (
                    selectedCategorias.map((catId) => {
                      const cat = categorias.find(c => c.id === catId);
                      return (
                        <div key={catId} className="flex items-center gap-1 bg-[#EE2020] text-white px-3 py-1 rounded-full text-sm">
                          <span>{cat?.nome}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedCategorias(selectedCategorias.filter(id => id !== catId))}
                            className="hover:opacity-70"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-gray-500 text-sm">Nenhuma categoria selecionada</p>
                  )}
                </div>

                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value && !selectedCategorias.includes(e.target.value)) {
                      setSelectedCategorias([...selectedCategorias, e.target.value]);
                    }
                  }}
                  className="w-full px-4 py-2 border rounded-lg text-sm"
                >
                  <option value="">Selecionar categoria existente</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Jogadores</label>
              <input type="text" value={formData.jogadores} onChange={(e) => setFormData({ ...formData, jogadores: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Dificuldade</label>
              <select value={formData.dificuldade} onChange={(e) => setFormData({ ...formData, dificuldade: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                <option>Fácil</option>
                <option>Médio</option>
                <option>Difícil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">URL da Imagem</label>
              <input type="text" value={formData.imagem_url} onChange={(e) => setFormData({ ...formData, imagem_url: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">URL do Vídeo</label>
              <input type="text" value={formData.video_url} onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Descrição</label>
              <textarea value={formData.descricao} onChange={(e) => setFormData({ ...formData, descricao: e.target.value })} className="w-full px-4 py-2 border rounded-lg" rows={3} />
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
