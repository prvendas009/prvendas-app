import { useState } from 'react';
import { X, Calendar, DollarSign } from 'lucide-react';

interface PagamentoModalProps {
  valor: number;
  dataVencimento: Date;
  onConfirm: (valorPago: number, novaDataVencimento: Date) => void;
  onCancel: () => void;
  tipo: 'receber' | 'pagar';
}

export function PagamentoModal({ valor, dataVencimento, onConfirm, onCancel, tipo }: PagamentoModalProps) {
  const [valorPago, setValorPago] = useState(valor.toString());
  const [novaData, setNovaData] = useState(dataVencimento.toISOString().split('T')[0]);
  const [opcao, setOpcao] = useState<'pagar' | 'adiar'>('pagar');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (opcao === 'pagar') {
      onConfirm(parseFloat(valorPago), dataVencimento);
    } else {
      onConfirm(0, new Date(novaData));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">
            {tipo === 'receber' ? 'Receber Pagamento' : 'Pagar Conta'}
          </h3>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-3 mb-4">
            <button
              type="button"
              onClick={() => setOpcao('pagar')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition ${
                opcao === 'pagar'
                  ? 'border-green-600 bg-green-50 text-green-700 font-semibold'
                  : 'border-gray-300 hover:border-green-400'
              }`}
            >
              Pagar Agora
            </button>
            <button
              type="button"
              onClick={() => setOpcao('adiar')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition ${
                opcao === 'adiar'
                  ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              Adiar Vencimento
            </button>
          </div>

          {opcao === 'pagar' ? (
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Valor total: R$ {valor.toFixed(2)}
              </p>
            </div>
          ) : (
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Vencimento atual: {dataVencimento.toLocaleDateString('pt-BR')}
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className={`flex-1 py-2 rounded-lg text-white font-semibold transition ${
                opcao === 'pagar'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {opcao === 'pagar' ? 'Confirmar Pagamento' : 'Adiar Vencimento'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
