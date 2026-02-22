import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { Fornecedor } from '../types';
import { fornecedorService } from '../services/fornecedorService';
import { Pagination } from './Pagination';
import { SortableHeader } from './SortableHeader';
import { usePagination } from '../hooks/usePagination';
import { useSortable } from '../hooks/useSortable';

export function Fornecedores() {
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingFornecedor, setEditingFornecedor] = useState<Fornecedor | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    telefone: '',
    email: '',
    endereco: ''
  });

  useEffect(() => {
    loadFornecedores();
  }, []);

  const loadFornecedores = async () => {
    const data = await fornecedorService.getAll();
    setFornecedores(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingFornecedor) {
      await fornecedorService.update(editingFornecedor.id!, formData);
    } else {
      await fornecedorService.create({ ...formData, dataCadastro: new Date() });
    }

    resetForm();
    loadFornecedores();
  };

  const handleEdit = (fornecedor: Fornecedor) => {
    setEditingFornecedor(fornecedor);
    setFormData({
      nome: fornecedor.nome,
      cnpj: fornecedor.cnpj || '',
      telefone: fornecedor.telefone,
      email: fornecedor.email || '',
      endereco: fornecedor.endereco || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir este fornecedor?')) {
      await fornecedorService.delete(id);
      loadFornecedores();
    }
  };

  const resetForm = () => {
    setFormData({ nome: '', cnpj: '', telefone: '', email: '', endereco: '' });
    setEditingFornecedor(null);
    setShowForm(false);
  };

  const { sortedItems, sortKey, sortDirection, handleSort } = useSortable(fornecedores);
  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
    hasNextPage,
    hasPrevPage
  } = usePagination(sortedItems, 100);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Fornecedores</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Novo Fornecedor
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">
              {editingFornecedor ? 'Editar Fornecedor' : 'Novo Fornecedor'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
              <input
                type="text"
                required
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone *</label>
              <input
                type="tel"
                required
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ</label>
              <input
                type="text"
                value={formData.cnpj}
                onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
              <input
                type="text"
                value={formData.endereco}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                {editingFornecedor ? 'Atualizar' : 'Cadastrar'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-gray-50">
            <tr>
              <SortableHeader
                label="Nome"
                sortKey="nome"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="CNPJ"
                sortKey="cnpj"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Telefone"
                sortKey="telefone"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Email"
                sortKey="email"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedItems.map((fornecedor) => (
              <tr key={fornecedor.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{fornecedor.nome}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fornecedor.cnpj || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fornecedor.telefone}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{fornecedor.email || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleEdit(fornecedor)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(fornecedor.id!)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        {paginatedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Nenhum fornecedor encontrado
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={goToPage}
          hasNextPage={hasNextPage}
          hasPrevPage={hasPrevPage}
        />
      </div>
    </div>
  );
}
