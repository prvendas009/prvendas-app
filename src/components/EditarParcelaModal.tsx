import { useState } from 'react';
import { X, Calendar, DollarSign, Trash2 } from 'lucide-react';

interface EditarParcelaModalProps {
  valor: number;
  valorPago: number;
  valorTotal: number;
  dataVencimento: Date;
  onConfirm: (valorPago: number, novaDataVencimento: Date, criarNovaParcela?: boolean, editarValorPago?: boolean) => void;
  onDelete: () => void;
  onCancel: () => void;
  tipo: 'receber' | 'pagar';
}

export function EditarParcelaModal({ valor, valorPago: valorJaPago, valorTotal, dataVencimento, onConfirm, onDelete, onCancel, tipo }: EditarParcelaModalProps) {
  const [tipoPagamento, setTipoPagamento] = useState<'integral' | 'parcial' | 'adiar' | 'editar'>('integral');
  const [valorPago, setValorPago] = useState(valor.toString());
  const [novaData, setNovaData] = useState(dataVencimento.toISOString().split('T')[0]);
  const [novoValorPago, setNovoValorPago] = useState(valorJaPago.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tipoPagamento === 'adiar') {
      onConfirm(0, new Date(novaData), false, false);
    } else if (tipoPagamento === 'integral') {
      onConfirm(valor, dataVencimento, false, false);
    } else if (tipoPagamento === 'editar') {
      const novoTotal = parseFloat(novoValorPago);
      onConfirm(novoTotal, dataVencimento, false, true);
    } else {
      onConfirm(parseFloat(valorPago), dataVencimento, false, false);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Tem certeza que deseja excluir esta parcela do contas a receber?')) {
      onDelete();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">
            {tipo === 'receber' ? 'Editar Conta a Receber' : 'Editar Conta a Pagar'}
          </h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-4 gap-2 mb-4">
            <button
              type="button"
              onClick={() => setTipoPagamento('integral')}
              className={`py-2 px-2 rounded-lg border-2 transition text-xs ${
                tipoPagamento === 'integral'
                  ? 'border-green-600 bg-green-50 text-green-700 font-semibold'
                  : 'border-gray-300 hover:border-green-400'
              }`}
            >
              Integral
            </button>
            <button
              type="button"
              onClick={() => setTipoPagamento('parcial')}
              className={`py-2 px-2 rounded-lg border-2 transition text-xs ${
                tipoPagamento === 'parcial'
                  ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              Parcial
            </button>
            <button
              type="button"
              onClick={() => setTipoPagamento('editar')}
              className={`py-2 px-2 rounded-lg border-2 transition text-xs ${
                tipoPagamento === 'editar'
                  ? 'border-gray-600 bg-gray-50 text-gray-700 font-semibold'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              Editar Pago
            </button>
            <button
              type="button"
              onClick={() => setTipoPagamento('adiar')}
              className={`py-2 px-2 rounded-lg border-2 transition text-xs ${
                tipoPagamento === 'adiar'
                  ? 'border-orange-600 bg-orange-50 text-orange-700 font-semibold'
                  : 'border-gray-300 hover:border-orange-400'
              }`}
            >
              Adiar
            </button>
          </div>

          {tipoPagamento === 'integral' && (
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Valor Total:</span>
                <span className="text-xl font-bold text-green-600">R$ {valor.toFixed(2)}</span>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                O valor total será pago integralmente
              </p>
            </div>
          )}

          {tipoPagamento === 'parcial' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <DollarSign size={18} />
                Valor a Pagar
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={valor}
                value={valorPago}
                onChange={(e) => setValorPago(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Valor total: R$ {valor.toFixed(2)}
              </p>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Calendar size={18} />
                  Alterar Vencimento (opcional)
                </label>
                <input
                  type="date"
                  value={novaData}
                  onChange={(e) => setNovaData(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Vencimento atual: {dataVencimento.toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          )}

          {tipoPagamento === 'editar' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <DollarSign size={18} />
                Editar Valor Já Pago
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max={valorTotal}
                value={novoValorPago}
                onChange={(e) => setNovoValorPago(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Valor atual pago: R$ {valorJaPago.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">
                Valor total da parcela: R$ {valorTotal.toFixed(2)}
              </p>
            </div>
          )}

          {tipoPagamento === 'adiar' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Calendar size={18} />
                Nova Data de Vencimento
              </label>
              <input
                type="date"
                value={novaData}
                onChange={(e) => setNovaData(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Vencimento atual: {dataVencimento.toLocaleDateString('pt-BR')}
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-4 border-t">
            <button
              type="submit"
              className={`flex-1 py-2 rounded-lg text-white font-semibold transition ${
                tipoPagamento === 'integral' || tipoPagamento === 'parcial'
                  ? 'bg-green-600 hover:bg-green-700'
                  : tipoPagamento === 'editar'
                  ? 'bg-gray-600 hover:bg-gray-700'
                  : 'bg-orange-600 hover:bg-orange-700'
              }`}
            >
              {tipoPagamento === 'adiar' ? 'Adiar Vencimento' : tipoPagamento === 'editar' ? 'Salvar Alteração' : 'Confirmar Pagamento'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Cancelar
            </button>
          </div>

          <button
            type="button"
            onClick={handleDelete}
            className="w-full flex items-center justify-center gap-2 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <Trash2 size={18} />
            Excluir Parcela
          </button>
        </form>
      </div>
    </div>
  );
}
