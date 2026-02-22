import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Compra, Fornecedor, Produto } from '../types';
import { compraService } from '../services/compraService';
import { fornecedorService } from '../services/fornecedorService';
import { produtoService } from '../services/produtoService';
import { ComprasForm } from './ComprasForm';
import { EditarCompraModal } from './EditarCompraModal';
import { Pagination } from './Pagination';
import { SortableHeader } from './SortableHeader';
import { usePagination } from '../hooks/usePagination';
import { useSortable } from '../hooks/useSortable';

export function Compras() {
  const [compras, setCompras] = useState<Compra[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [compraEditando, setCompraEditando] = useState<Compra | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [comprasData, fornecedoresData, produtosData] = await Promise.all([
      compraService.getAll(),
      fornecedorService.getAll(),
      produtoService.getAll()
    ]);
    setCompras(comprasData);
    setFornecedores(fornecedoresData);
    setProdutos(produtosData);
  };

  const handleSubmit = async (data: any) => {
    const fornecedor = fornecedores.find(f => f.id === data.fornecedorId);
    if (!fornecedor) return;

    const total = data.itens.reduce((sum: number, item: any) => sum + item.subtotal, 0);
    const resto = total - data.valorPago;

    const compra = {
      fornecedorId: fornecedor.id!,
      nomeFornecedor: fornecedor.nome,
      itens: data.itens,
      total,
      pago: data.valorPago,
      resto,
      fiado: resto > 0,
      dataCompra: new Date(),
      status: resto <= 0 ? 'pago' as const : data.valorPago > 0 ? 'parcial' as const : 'fiado' as const,
      numeroParcelas: data.numeroParcelas,
      parcelas: data.parcelas,
      formaPagamento: data.formaPagamento
    };

    await compraService.create(compra);
    setShowForm(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir esta compra?')) {
      await compraService.delete(id);
      loadData();
    }
  };

  const handleEditar = (compra: Compra) => {
    setCompraEditando(compra);
  };

  const handleConfirmarEdicao = async (compraAtualizada: Partial<Compra>) => {
    if (!compraEditando) return;

    await compraService.update(compraEditando.id!, compraAtualizada);
    setCompraEditando(null);
    loadData();
  };

  const { sortedItems, sortKey, sortDirection, handleSort } = useSortable(compras);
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
        <h2 className="text-2xl font-bold text-gray-800">Compras</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
        >
          <Plus size={20} />
          Nova Compra
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Nova Compra</h3>
          <ComprasForm
            fornecedores={fornecedores}
            produtos={produtos}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-gray-50">
            <tr>
              <SortableHeader
                label="Data"
                sortKey="dataCompra"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Fornecedor"
                sortKey="nomeFornecedor"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Total"
                sortKey="total"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-right"
              />
              <SortableHeader
                label="Parcelas"
                sortKey="numeroParcelas"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-center"
              />
              <SortableHeader
                label="Restante"
                sortKey="resto"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-right"
              />
              <SortableHeader
                label="Status"
                sortKey="status"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-center"
              />
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedItems.map((compra) => (
              <>
                <tr key={compra.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {compra.dataCompra.toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{compra.nomeFornecedor}</td>
                  <td className="px-6 py-4 text-sm text-right">R$ {compra.total.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-center">{compra.numeroParcelas}x</td>
                  <td className="px-6 py-4 text-sm text-right text-red-600 font-semibold">
                    R$ {compra.resto.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      compra.status === 'pago' ? 'bg-green-100 text-green-800' :
                      compra.status === 'parcial' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {compra.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleEditar(compra)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(compra.id!)}
                        className="text-red-600 hover:text-red-900"
                        title="Excluir"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              </>
            ))}
          </tbody>
        </table>
        </div>

        {paginatedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Nenhuma compra encontrada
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

      {compraEditando && (
        <EditarCompraModal
          compra={compraEditando}
          produtos={produtos}
          onConfirm={handleConfirmarEdicao}
          onCancel={() => setCompraEditando(null)}
        />
      )}
    </div>
  );
}
