import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, AlertTriangle, MessageCircle } from 'lucide-react';
import { Produto, Fornecedor, Cliente } from '../types';
import { produtoService } from '../services/produtoService';
import { fornecedorService } from '../services/fornecedorService';
import { clienteService } from '../services/clienteService';
import { EnviarPromocaoModal } from './EnviarPromocaoModal';
import { Pagination } from './Pagination';
import { SortableHeader } from './SortableHeader';
import { usePagination } from '../hooks/usePagination';
import { useSortable } from '../hooks/useSortable';

export function Produtos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduto, setEditingProduto] = useState<Produto | null>(null);
  const [showPromocaoModal, setShowPromocaoModal] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    categoria: '',
    precoCompra: '',
    precoVenda: '',
    estoque: '',
    estoqueMinimo: '',
    fornecedorId: ''
  });

  useEffect(() => {
    loadProdutos();
    loadFornecedores();
    loadClientes();
  }, []);

  const loadProdutos = async () => {
    const data = await produtoService.getAll();
    setProdutos(data);
  };

  const loadFornecedores = async () => {
    const data = await fornecedorService.getAll();
    setFornecedores(data);
  };

  const loadClientes = async () => {
    const data = await clienteService.getAll();
    setClientes(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const produtoData = {
      nome: formData.nome,
      descricao: formData.descricao,
      categoria: formData.categoria,
      precoCompra: parseFloat(formData.precoCompra),
      precoVenda: parseFloat(formData.precoVenda),
      estoque: parseInt(formData.estoque),
      estoqueMinimo: parseInt(formData.estoqueMinimo),
      fornecedorId: formData.fornecedorId || undefined,
      dataCadastro: new Date()
    };

    if (editingProduto) {
      await produtoService.update(editingProduto.id!, produtoData);
    } else {
      await produtoService.create(produtoData);
    }

    resetForm();
    loadProdutos();
  };

  const handleEdit = (produto: Produto) => {
    setEditingProduto(produto);
    setFormData({
      nome: produto.nome,
      descricao: produto.descricao || '',
      categoria: produto.categoria,
      precoCompra: produto.precoCompra.toString(),
      precoVenda: produto.precoVenda.toString(),
      estoque: produto.estoque.toString(),
      estoqueMinimo: produto.estoqueMinimo.toString(),
      fornecedorId: produto.fornecedorId || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir este produto?')) {
      await produtoService.delete(id);
      loadProdutos();
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      descricao: '',
      categoria: '',
      precoCompra: '',
      precoVenda: '',
      estoque: '',
      estoqueMinimo: '',
      fornecedorId: ''
    });
    setEditingProduto(null);
    setShowForm(false);
  };

  const { sortedItems, sortKey, sortDirection, handleSort } = useSortable(produtos);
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
        <h2 className="text-2xl font-bold text-gray-800">Produtos</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowPromocaoModal(true)}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
          >
            <MessageCircle size={20} />
            Enviar Promoção
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={20} />
            Novo Produto
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">
              {editingProduto ? 'Editar Produto' : 'Novo Produto'}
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
              <input
                type="text"
                required
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço Compra *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.precoCompra}
                onChange={(e) => setFormData({ ...formData, precoCompra: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço Venda *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.precoVenda}
                onChange={(e) => setFormData({ ...formData, precoVenda: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estoque *</label>
              <input
                type="number"
                required
                value={formData.estoque}
                onChange={(e) => setFormData({ ...formData, estoque: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mínimo *</label>
              <input
                type="number"
                required
                value={formData.estoqueMinimo}
                onChange={(e) => setFormData({ ...formData, estoqueMinimo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor</label>
              <select
                value={formData.fornecedorId}
                onChange={(e) => setFormData({ ...formData, fornecedorId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione...</option>
                {fornecedores.map(f => (
                  <option key={f.id} value={f.id}>{f.nome}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                {editingProduto ? 'Atualizar' : 'Cadastrar'}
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
                label="Categoria"
                sortKey="categoria"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Preço Venda"
                sortKey="precoVenda"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Estoque"
                sortKey="estoque"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedItems.map((produto) => (
              <tr key={produto.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{produto.nome}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{produto.categoria}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">R$ {produto.precoVenda.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={produto.estoque <= produto.estoqueMinimo ? 'text-red-600 font-semibold flex items-center gap-1' : 'text-gray-900'}>
                    {produto.estoque <= produto.estoqueMinimo && <AlertTriangle size={16} />}
                    {produto.estoque}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleEdit(produto)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(produto.id!)}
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
            Nenhum produto encontrado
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

      {showPromocaoModal && (
        <EnviarPromocaoModal
          clientes={clientes}
          produtos={produtos}
          onClose={() => setShowPromocaoModal(false)}
        />
      )}
    </div>
  );
}
