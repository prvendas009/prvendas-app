import { useState, useEffect } from 'react';
import { Calendar, Edit2, Filter } from 'lucide-react';
import { ParcelaCompra, Fornecedor } from '../types';
import { compraService } from '../services/compraService';
import { fornecedorService } from '../services/fornecedorService';
import { EditarParcelaCompraModal } from './EditarParcelaCompraModal';
import { Pagination } from './Pagination';
import { SortableHeader } from './SortableHeader';
import { usePagination } from '../hooks/usePagination';
import { useSortable } from '../hooks/useSortable';

export function ContasPagar() {
  const [parcelas, setParcelas] = useState<ParcelaCompra[]>([]);
  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [statusFiltro, setStatusFiltro] = useState<string>('todas');
  const [fornecedorFiltro, setFornecedorFiltro] = useState<string>('todos');
  const [parcelaSelecionada, setParcelaSelecionada] = useState<ParcelaCompra | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [todasParcelas, todosFornecedores] = await Promise.all([
      compraService.getAllParcelas(),
      fornecedorService.getAll()
    ]);
    setParcelas(todasParcelas);
    setFornecedores(todosFornecedores);
  };

  const filtrarParcelas = () => {
    let parcelasFiltradas = [...parcelas];

    if (dataInicio) {
      const inicio = new Date(dataInicio);
      parcelasFiltradas = parcelasFiltradas.filter(p =>
        p.dataVencimento >= inicio
      );
    }

    if (dataFim) {
      const fim = new Date(dataFim);
      parcelasFiltradas = parcelasFiltradas.filter(p =>
        p.dataVencimento <= fim
      );
    }

    if (statusFiltro !== 'todas') {
      parcelasFiltradas = parcelasFiltradas.filter(p =>
        p.status === statusFiltro
      );
    }

    if (fornecedorFiltro !== 'todos') {
      parcelasFiltradas = parcelasFiltradas.filter(p =>
        p.fornecedorId === fornecedorFiltro
      );
    }

    return parcelasFiltradas;
  };

  const calcularTotal = () => {
    const parcelasFiltradas = filtrarParcelas();
    return parcelasFiltradas.reduce((sum, p) => sum + (p.valorParcela - p.valorPago), 0);
  };

  const handlePagamento = async (valorPago: number, novaDataVencimento: Date, criarNovaParcela?: boolean, editarValorPago?: boolean) => {
    if (!parcelaSelecionada) return;

    if (valorPago > 0 || criarNovaParcela || editarValorPago) {
      await compraService.pagarParcela(
        parcelaSelecionada.id!,
        parcelaSelecionada.compraId,
        parcelaSelecionada.fornecedorId,
        valorPago,
        novaDataVencimento,
        criarNovaParcela,
        editarValorPago
      );
    } else {
      await compraService.adiarParcela(parcelaSelecionada.id!, novaDataVencimento);
    }

    setParcelaSelecionada(null);
    loadData();
  };

  const handleExcluirParcela = async () => {
    if (!parcelaSelecionada) return;

    await compraService.excluirParcela(parcelaSelecionada.id!, parcelaSelecionada.compraId, parcelaSelecionada.fornecedorId);
    setParcelaSelecionada(null);
    loadData();
  };

  const parcelasFiltradas = filtrarParcelas();
  const { sortedItems, sortKey, sortDirection, handleSort } = useSortable(parcelasFiltradas);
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
        <h2 className="text-2xl font-bold text-gray-800">Contas a Pagar</h2>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-800">Filtros</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor</label>
            <select
              value={fornecedorFiltro}
              onChange={(e) => setFornecedorFiltro(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="todos">Todos</option>
              {fornecedores.map(f => (
                <option key={f.id} value={f.id}>{f.nome}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="todas">Todas</option>
              <option value="pendente">Pendentes</option>
              <option value="vencido">Vencidas</option>
              <option value="pago">Pagas</option>
            </select>
          </div>
        </div>

        <div className="mt-4 p-4 bg-orange-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-700">Total a Pagar:</span>
            <span className="text-2xl font-bold text-orange-600">R$ {calcularTotal().toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50">
            <tr>
              <SortableHeader
                label="Fornecedor"
                sortKey="nomeFornecedor"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Parcela"
                sortKey="numeroParcela"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-center"
              />
              <SortableHeader
                label="Vencimento"
                sortKey="dataVencimento"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-left"
              />
              <SortableHeader
                label="Valor"
                sortKey="valorParcela"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-right"
              />
              <SortableHeader
                label="Pago"
                sortKey="valorPago"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-right"
              />
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Restante</th>
              <SortableHeader
                label="Status"
                sortKey="status"
                currentSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="text-center"
              />
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedItems.map((parcela) => {
              const restante = parcela.valorParcela - parcela.valorPago;
              return (
                <tr key={parcela.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {parcela.nomeFornecedor || 'Fornecedor não encontrado'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-700">
                    {parcela.numeroParcela}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      {parcela.dataVencimento.toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    R$ {parcela.valorParcela.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600">
                    R$ {parcela.valorPago.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-semibold">
                    R$ {restante.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      parcela.status === 'pago' ? 'bg-green-100 text-green-800' :
                      parcela.status === 'vencido' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {parcela.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button
                      onClick={() => setParcelaSelecionada(parcela)}
                      className="text-blue-600 hover:text-blue-900 flex items-center gap-1 ml-auto"
                    >
                      <Edit2 size={18} />
                      Editar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>

        {paginatedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Nenhuma parcela encontrada com os filtros selecionados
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

      {parcelaSelecionada && (
        <EditarParcelaCompraModal
          valor={parcelaSelecionada.valorParcela - parcelaSelecionada.valorPago}
          valorPago={parcelaSelecionada.valorPago}
          valorTotal={parcelaSelecionada.valorParcela}
          dataVencimento={parcelaSelecionada.dataVencimento}
          onConfirm={handlePagamento}
          onDelete={handleExcluirParcela}
          onCancel={() => setParcelaSelecionada(null)}
        />
      )}
    </div>
  );
}
