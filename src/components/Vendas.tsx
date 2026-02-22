import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Venda, Cliente, Produto } from '../types';
import { vendaService } from '../services/vendaService';
import { clienteService } from '../services/clienteService';
import { produtoService } from '../services/produtoService';
import { VendasForm } from './VendasForm';
import { EditarVendaModal } from './EditarVendaModal';
import { Pagination } from './Pagination';
import { SortableHeader } from './SortableHeader';
import { usePagination } from '../hooks/usePagination';
import { useSortable } from '../hooks/useSortable';

export function Vendas() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [vendaEditando, setVendaEditando] = useState<Venda | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [vendasData, clientesData, produtosData] = await Promise.all([
      vendaService.getAll(),
      clienteService.getAll(),
      produtoService.getAll()
    ]);
    setVendas(vendasData);
    setClientes(clientesData);
    setProdutos(produtosData);
  };

  const handleSubmit = async (data: any) => {
    const cliente = clientes.find(c => c.id === data.clienteId);
    if (!cliente) return;

    const total = data.itens.reduce((sum: number, item: any) => sum + item.subtotal, 0);
    const resto = total - data.valorPago;

    const venda = {
      clienteId: cliente.id!,
      nomeCliente: cliente.nome,
      itens: data.itens,
      total,
      pago: data.valorPago,
      resto,
      fiado: resto > 0,
      dataVenda: new Date(),
      status: resto <= 0 ? 'pago' as const : data.valorPago > 0 ? 'parcial' as const : 'fiado' as const,
      numeroParcelas: data.numeroParcelas,
      parcelas: data.parcelas,
      formaPagamento: data.formaPagamento
    };

    await vendaService.create(venda);
    setShowForm(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir esta venda?')) {
      await vendaService.delete(id);
      loadData();
    }
  };

  const handleEditar = (venda: Venda) => {
    setVendaEditando(venda);
  };

  const handleConfirmarEdicao = async (vendaAtualizada: Partial<Venda>) => {
    if (!vendaEditando) return;

    await vendaService.update(vendaEditando.id!, vendaAtualizada);
    setVendaEditando(null);
    loadData();
  };

  const { sortedItems, sortKey, sortDirection, handleSort } = useSortable(vendas);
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
        <h2 className="text-2xl font-bold text-gray-800">Vendas</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          <Plus size={20} />
          Nova Venda
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4">Nova Venda</h3>
          <VendasForm
            clientes={clientes}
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
                  sortKey="dataVenda"
                  currentSortKey={sortKey}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  className="text-left"
                />
                <SortableHeader
                  label="Cliente"
                  sortKey="nomeCliente"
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
              {paginatedItems.map((venda) => (
                <>
                  <tr key={venda.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {venda.dataVenda.toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{venda.nomeCliente}</td>
                    <td className="px-6 py-4 text-sm text-right whitespace-nowrap">R$ {venda.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-center whitespace-nowrap">{venda.numeroParcelas}x</td>
                    <td className="px-6 py-4 text-sm text-right text-red-600 font-semibold whitespace-nowrap">
                      R$ {venda.resto.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${
                        venda.status === 'pago' ? 'bg-green-100 text-green-800' :
                        venda.status === 'parcial' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {venda.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleEditar(venda)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(venda.id!)}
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
            Nenhuma venda encontrada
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

      {vendaEditando && (
        <EditarVendaModal
          venda={vendaEditando}
          produtos={produtos}
          onConfirm={handleConfirmarEdicao}
          onCancel={() => setVendaEditando(null)}
        />
      )}
    </div>
  );
}
