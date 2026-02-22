import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Users, Package, AlertTriangle, DollarSign, Calendar, Bell } from 'lucide-react';
import { vendaService } from '../services/vendaService';
import { compraService } from '../services/compraService';
import { clienteService } from '../services/clienteService';
import { produtoService } from '../services/produtoService';
import { ParcelaVenda, ParcelaCompra } from '../types';

export function Dashboard() {
  const hoje = new Date();
  const [dataInicioReceber, setDataInicioReceber] = useState(() => {
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    return inicio.toISOString().split('T')[0];
  });
  const [dataFimReceber, setDataFimReceber] = useState(() => {
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    return fim.toISOString().split('T')[0];
  });
  const [dataInicioPagar, setDataInicioPagar] = useState(() => {
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    return inicio.toISOString().split('T')[0];
  });
  const [dataFimPagar, setDataFimPagar] = useState(() => {
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    return fim.toISOString().split('T')[0];
  });
  const [dataInicioVencimento, setDataInicioVencimento] = useState(() => {
    return hoje.toISOString().split('T')[0];
  });
  const [dataFimVencimento, setDataFimVencimento] = useState(() => {
    const dataLimite = new Date(hoje);
    dataLimite.setDate(dataLimite.getDate() + 5);
    return dataLimite.toISOString().split('T')[0];
  });

  const [stats, setStats] = useState({
    totalVendas: 0,
    totalCompras: 0,
    totalClientes: 0,
    totalProdutos: 0,
    vendasMes: 0,
    comprasMes: 0,
    contasReceber: 0,
    contasPagar: 0,
    produtosBaixoEstoque: 0,
    lucroEstimado: 0
  });

  const [parcelasProximasVencimento, setParcelasProximasVencimento] = useState<ParcelaVenda[]>([]);
  const [parcelasReceber, setParcelasReceber] = useState<ParcelaVenda[]>([]);
  const [parcelasPagar, setParcelasPagar] = useState<ParcelaCompra[]>([]);

  useEffect(() => {
    loadStats();
  }, [dataInicioReceber, dataFimReceber, dataInicioPagar, dataFimPagar, dataInicioVencimento, dataFimVencimento]);

  const loadStats = async () => {
    const [vendas, compras, clientes, produtos, todasParcelasVendas, todasParcelasCompras] = await Promise.all([
      vendaService.getAll(),
      compraService.getAll(),
      clienteService.getAll(),
      produtoService.getAll(),
      vendaService.getAllParcelas(),
      compraService.getAllParcelas()
    ]);

    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();

    const vendasMes = vendas.filter(v => {
      const dataVenda = v.dataVenda;
      return dataVenda.getMonth() === mesAtual && dataVenda.getFullYear() === anoAtual;
    });

    const comprasMes = compras.filter(c => {
      const dataCompra = c.dataCompra;
      return dataCompra.getMonth() === mesAtual && dataCompra.getFullYear() === anoAtual;
    });

    const totalVendasMes = vendasMes.reduce((sum, v) => sum + v.total, 0);
    const totalComprasMes = comprasMes.reduce((sum, c) => sum + c.total, 0);

    const inicioReceber = new Date(dataInicioReceber);
    const fimReceber = new Date(dataFimReceber);
    const parcelasReceberFiltradas = todasParcelasVendas.filter(p =>
      p.status !== 'pago' &&
      p.dataVencimento >= inicioReceber &&
      p.dataVencimento <= fimReceber
    );
    const contasReceber = parcelasReceberFiltradas.reduce((sum, p) => sum + (p.valorParcela - p.valorPago), 0);

    const inicioPagar = new Date(dataInicioPagar);
    const fimPagar = new Date(dataFimPagar);
    const parcelasPagarFiltradas = todasParcelasCompras.filter(p =>
      p.status !== 'pago' &&
      p.dataVencimento >= inicioPagar &&
      p.dataVencimento <= fimPagar
    );
    const contasPagar = parcelasPagarFiltradas.reduce((sum, p) => sum + (p.valorParcela - p.valorPago), 0);

    const produtosBaixoEstoque = produtos.filter(p => p.estoque <= p.estoqueMinimo).length;

    const totalVendasValor = vendas.reduce((sum, v) => sum + v.total, 0);
    const totalComprasValor = compras.reduce((sum, c) => sum + c.total, 0);
    const lucroEstimado = totalVendasValor - totalComprasValor;

    const inicioVencimento = new Date(dataInicioVencimento);
    const fimVencimento = new Date(dataFimVencimento);
    const proximasVencer = todasParcelasVendas.filter(p =>
      p.status !== 'pago' &&
      p.dataVencimento >= inicioVencimento &&
      p.dataVencimento <= fimVencimento
    ).sort((a, b) => a.dataVencimento.getTime() - b.dataVencimento.getTime());

    setStats({
      totalVendas: vendas.length,
      totalCompras: compras.length,
      totalClientes: clientes.length,
      totalProdutos: produtos.length,
      vendasMes: totalVendasMes,
      comprasMes: totalComprasMes,
      contasReceber,
      contasPagar,
      produtosBaixoEstoque,
      lucroEstimado
    });

    setParcelasProximasVencimento(proximasVencer);
    setParcelasReceber(parcelasReceberFiltradas);
    setParcelasPagar(parcelasPagarFiltradas);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-600 mt-1">Visão geral do seu negócio</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total de Clientes</p>
              <p className="text-3xl font-bold mt-2">{stats.totalClientes}</p>
            </div>
            <Users size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total de Produtos</p>
              <p className="text-3xl font-bold mt-2">{stats.totalProdutos}</p>
            </div>
            <Package size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Vendas Realizadas</p>
              <p className="text-3xl font-bold mt-2">{stats.totalVendas}</p>
            </div>
            <TrendingUp size={40} className="opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Compras Realizadas</p>
              <p className="text-3xl font-bold mt-2">{stats.totalCompras}</p>
            </div>
            <TrendingDown size={40} className="opacity-80" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Vendas do Mês</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total em Vendas</span>
              <span className="text-2xl font-bold text-green-600">R$ {stats.vendasMes.toFixed(2)}</span>
            </div>
            <div className="border-t pt-3 space-y-3">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <DollarSign size={20} className="text-red-500" />
                Contas a Receber
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Data Início</label>
                  <input
                    type="date"
                    value={dataInicioReceber}
                    onChange={(e) => setDataInicioReceber(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
                  <input
                    type="date"
                    value={dataFimReceber}
                    onChange={(e) => setDataFimReceber(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-gray-600">Total</span>
                <span className="text-xl font-semibold text-red-600">R$ {stats.contasReceber.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Compras do Mês</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total em Compras</span>
              <span className="text-2xl font-bold text-orange-600">R$ {stats.comprasMes.toFixed(2)}</span>
            </div>
            <div className="border-t pt-3 space-y-3">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <DollarSign size={20} className="text-red-500" />
                Contas a Pagar
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Data Início</label>
                  <input
                    type="date"
                    value={dataInicioPagar}
                    onChange={(e) => setDataInicioPagar(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
                  <input
                    type="date"
                    value={dataFimPagar}
                    onChange={(e) => setDataFimPagar(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-gray-600">Total</span>
                <span className="text-xl font-semibold text-red-600">R$ {stats.contasPagar.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Resumo Financeiro</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700 font-medium">Lucro Estimado</span>
              <span className="text-2xl font-bold text-green-600">R$ {stats.lucroEstimado.toFixed(2)}</span>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Baseado no total de vendas menos total de compras
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="text-yellow-600" size={24} />
            Alertas de Estoque
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-gray-700 font-medium">Produtos com estoque baixo</span>
              <span className="text-2xl font-bold text-yellow-600">{stats.produtosBaixoEstoque}</span>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Produtos abaixo do estoque mínimo configurado
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Bell className="text-blue-600" size={24} />
          Vendas a Vencer
        </h3>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Data Início</label>
            <input
              type="date"
              value={dataInicioVencimento}
              onChange={(e) => setDataInicioVencimento(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
            <input
              type="date"
              value={dataFimVencimento}
              onChange={(e) => setDataFimVencimento(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {parcelasProximasVencimento.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            Nenhuma venda com vencimento no período
          </div>
        ) : (
          <div className="space-y-2">
            {parcelasProximasVencimento.map((parcela) => (
              <div key={parcela.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-4">
                  <Calendar size={18} className="text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Cliente: {parcela.nomeCliente || parcela.clienteId}</p>
                    <p className="text-xs text-gray-600">
                      Vencimento: {parcela.dataVencimento.toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-blue-600">R$ {parcela.valorParcela.toFixed(2)}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    parcela.status === 'vencido' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {parcela.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
