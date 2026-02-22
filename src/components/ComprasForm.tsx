import { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, Banknote, CreditCard } from 'lucide-react';
import { ItemCompra, Fornecedor, Produto, ParcelaCompra, FormaPagamento } from '../types';

interface ComprasFormProps {
  fornecedores: Fornecedor[];
  produtos: Produto[];
  onSubmit: (data: {
    fornecedorId: string;
    itens: ItemCompra[];
    valorPago: number;
    numeroParcelas: number;
    parcelas: ParcelaCompra[];
    formaPagamento: FormaPagamento;
  }) => Promise<void>;
  onCancel: () => void;
}

export function ComprasForm({ fornecedores, produtos, onSubmit, onCancel }: ComprasFormProps) {
  const [selectedFornecedor, setSelectedFornecedor] = useState('');
  const [itens, setItens] = useState<ItemCompra[]>([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [precoUnitario, setPrecoUnitario] = useState('');
  const [valorPago, setValorPago] = useState('');
  const [numeroParcelas, setNumeroParcelas] = useState('1');
  const [parcelas, setParcelas] = useState<ParcelaCompra[]>([]);
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('dinheiro');
  const [diaVencimento, setDiaVencimento] = useState('10');

  const adicionarItem = () => {
    if (!produtoSelecionado || !quantidade || !precoUnitario) return;

    const produto = produtos.find(p => p.id === produtoSelecionado);
    if (!produto) return;

    const qtd = parseInt(quantidade);
    const preco = parseFloat(precoUnitario);

    const novoItem: ItemCompra = {
      produtoId: produto.id!,
      nomeProduto: produto.nome,
      quantidade: qtd,
      precoUnitario: preco,
      subtotal: preco * qtd
    };

    setItens([...itens, novoItem]);
    setProdutoSelecionado('');
    setQuantidade('1');
    setPrecoUnitario('');
  };

  const removerItem = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  const calcularTotal = () => {
    return itens.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const gerarParcelas = () => {
    const total = calcularTotal();
    const pagoAgora = parseFloat(valorPago) || 0;
    const numParcelas = parseInt(numeroParcelas) || 1;
    const dia = parseInt(diaVencimento) || 10;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const novasParcelas: ParcelaCompra[] = [];
    let valorRestante = total - pagoAgora;

    if (valorRestante <= 0) {
      setParcelas([]);
      return;
    }

    const valorParcela = valorRestante / numParcelas;

    const primeiraParcela = new Date();
    primeiraParcela.setDate(dia);
    primeiraParcela.setHours(0, 0, 0, 0);

    let mesesOffset = 0;
    if (primeiraParcela <= hoje) {
      mesesOffset = 1;
    }

    for (let i = 0; i < numParcelas; i++) {
      const dataVencimento = new Date();
      dataVencimento.setMonth(dataVencimento.getMonth() + i + mesesOffset);
      dataVencimento.setDate(dia);
      dataVencimento.setHours(0, 0, 0, 0);

      novasParcelas.push({
        numeroParcela: i + 1,
        valorParcela: valorParcela,
        valorPago: 0,
        dataVencimento: dataVencimento,
        status: 'pendente',
        fornecedorId: selectedFornecedor,
        compraId: ''
      });
    }

    setParcelas(novasParcelas);
  };

  const atualizarDataVencimento = (index: number, novaData: string) => {
    const novasParcelas = [...parcelas];
    novasParcelas[index].dataVencimento = new Date(novaData);
    setParcelas(novasParcelas);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (itens.length === 0) {
      alert('Adicione pelo menos um produto!');
      return;
    }

    await onSubmit({
      fornecedorId: selectedFornecedor,
      itens,
      valorPago: parseFloat(valorPago) || 0,
      numeroParcelas: parseInt(numeroParcelas) || 1,
      parcelas,
      formaPagamento
    });
  };

  useEffect(() => {
    if (numeroParcelas && itens.length > 0 && selectedFornecedor) {
      gerarParcelas();
    }
  }, [numeroParcelas, itens, selectedFornecedor, valorPago, diaVencimento]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor *</label>
        <select
          required
          value={selectedFornecedor}
          onChange={(e) => setSelectedFornecedor(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Selecione...</option>
          {fornecedores.map(f => (
            <option key={f.id} value={f.id}>{f.nome}</option>
          ))}
        </select>
      </div>

      <div className="border-t pt-4">
        <h4 className="font-semibold mb-3">Produtos</h4>
        <div className="flex gap-2">
          <select
            value={produtoSelecionado}
            onChange={(e) => {
              setProdutoSelecionado(e.target.value);
              const prod = produtos.find(p => p.id === e.target.value);
              if (prod) setPrecoUnitario(prod.precoCompra.toString());
            }}
            className="flex-1 px-3 py-2 border rounded-lg"
          >
            <option value="">Selecione...</option>
            {produtos.map(p => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            placeholder="Qtd"
            className="w-20 px-3 py-2 border rounded-lg"
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={precoUnitario}
            onChange={(e) => setPrecoUnitario(e.target.value)}
            placeholder="Preço"
            className="w-28 px-3 py-2 border rounded-lg"
          />
          <button
            type="button"
            onClick={adicionarItem}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {itens.length > 0 && (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Produto</th>
                <th className="px-4 py-2 text-center">Qtd</th>
                <th className="px-4 py-2 text-right">Valor</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2">{item.nomeProduto}</td>
                  <td className="px-4 py-2 text-center">{item.quantidade}</td>
                  <td className="px-4 py-2 text-right">R$ {item.subtotal.toFixed(2)}</td>
                  <td className="px-4 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removerItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-gray-50 p-4 rounded-lg space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold">Total:</span>
          <span className="text-2xl font-bold text-orange-600">R$ {calcularTotal().toFixed(2)}</span>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Forma de Pagamento *</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormaPagamento('dinheiro')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition ${
                formaPagamento === 'dinheiro'
                  ? 'border-orange-600 bg-orange-50 text-orange-700'
                  : 'border-gray-300 hover:border-orange-400'
              }`}
            >
              <Banknote size={20} />
              <span className="font-medium">Dinheiro</span>
            </button>
            <button
              type="button"
              onClick={() => setFormaPagamento('pix')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition ${
                formaPagamento === 'pix'
                  ? 'border-orange-600 bg-orange-50 text-orange-700'
                  : 'border-gray-300 hover:border-orange-400'
              }`}
            >
              <CreditCard size={20} />
              <span className="font-medium">PIX</span>
            </button>
            <button
              type="button"
              onClick={() => setFormaPagamento('debito')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition ${
                formaPagamento === 'debito'
                  ? 'border-orange-600 bg-orange-50 text-orange-700'
                  : 'border-gray-300 hover:border-orange-400'
              }`}
            >
              <CreditCard size={20} />
              <span className="font-medium">Débito</span>
            </button>
            <button
              type="button"
              onClick={() => setFormaPagamento('credito')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition ${
                formaPagamento === 'credito'
                  ? 'border-orange-600 bg-orange-50 text-orange-700'
                  : 'border-gray-300 hover:border-orange-400'
              }`}
            >
              <CreditCard size={20} />
              <span className="font-medium">Crédito</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Parcelas *</label>
            <input
              type="number"
              min="1"
              required
              value={numeroParcelas}
              onChange={(e) => setNumeroParcelas(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Pago Agora</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={valorPago}
              onChange={(e) => setValorPago(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Dia Vencimento</label>
            <input
              type="number"
              min="1"
              max="31"
              value={diaVencimento}
              onChange={(e) => setDiaVencimento(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </div>

        {parcelas.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Calendar size={18} />
              Vencimentos
            </h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {parcelas.map((parcela, index) => (
                <div key={index} className="flex items-center gap-3 bg-white p-3 rounded border">
                  <span className="text-sm font-medium w-20">{index + 1}ª</span>
                  <input
                    type="date"
                    value={parcela.dataVencimento.toISOString().split('T')[0]}
                    onChange={(e) => atualizarDataVencimento(index, e.target.value)}
                    className="flex-1 px-3 py-2 border rounded-lg text-sm"
                  />
                  <span className="text-sm font-semibold w-28 text-right">
                    R$ {parcela.valorParcela.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700"
        >
          Finalizar Compra
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
