import { useState, useEffect } from 'react';
import { X, MessageCircle, Send } from 'lucide-react';
import { Cliente, Produto, TemplateWhatsApp } from '../types';
import { templateWhatsAppService } from '../services/templateWhatsAppService';
import { substituirVariaveis, enviarWhatsApp } from '../utils/whatsappUtils';

interface EnviarPromocaoModalProps {
  clientes: Cliente[];
  produtos: Produto[];
  onClose: () => void;
}

export function EnviarPromocaoModal({ clientes, produtos, onClose }: EnviarPromocaoModalProps) {
  const [templates, setTemplates] = useState<TemplateWhatsApp[]>([]);
  const [templateSelecionado, setTemplateSelecionado] = useState<string>('');
  const [clientesSelecionados, setClientesSelecionados] = useState<string[]>([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState<string>('');
  const [valorPromocional, setValorPromocional] = useState<string>('');
  const [mensagem, setMensagem] = useState('');
  const [selecionarTodos, setSelecionarTodos] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    const data = await templateWhatsAppService.getByTipo('promocao');
    setTemplates(data);

    if (data.length > 0) {
      setTemplateSelecionado(data[0].id!);
    }
  };

  useEffect(() => {
    if (templateSelecionado && produtoSelecionado) {
      gerarMensagem();
    }
  }, [templateSelecionado, produtoSelecionado, valorPromocional]);

  const gerarMensagem = () => {
    const template = templates.find(t => t.id === templateSelecionado);
    const produto = produtos.find(p => p.id === produtoSelecionado);

    if (template && produto) {
      const mensagemGerada = substituirVariaveis(template.mensagem, {
        produto,
        valor: valorPromocional ? parseFloat(valorPromocional) : produto.precoVenda
      });
      setMensagem(mensagemGerada);
    }
  };

  const handleSelecionarTodos = (checked: boolean) => {
    setSelecionarTodos(checked);
    if (checked) {
      setClientesSelecionados(clientes.map(c => c.id!));
    } else {
      setClientesSelecionados([]);
    }
  };

  const handleToggleCliente = (clienteId: string) => {
    if (clientesSelecionados.includes(clienteId)) {
      setClientesSelecionados(clientesSelecionados.filter(id => id !== clienteId));
      setSelecionarTodos(false);
    } else {
      const novosIds = [...clientesSelecionados, clienteId];
      setClientesSelecionados(novosIds);
      if (novosIds.length === clientes.length) {
        setSelecionarTodos(true);
      }
    }
  };

  const handleEnviarParaTodos = () => {
    if (clientesSelecionados.length === 0) {
      alert('Selecione pelo menos um cliente!');
      return;
    }

    if (!mensagem.trim()) {
      alert('A mensagem não pode estar vazia!');
      return;
    }

    const confirmar = window.confirm(
      `Você está prestes a abrir ${clientesSelecionados.length} conversa(s) no WhatsApp. As mensagens precisarão ser enviadas individualmente. Continuar?`
    );

    if (!confirmar) return;

    clientesSelecionados.forEach((clienteId, index) => {
      const cliente = clientes.find(c => c.id === clienteId);
      if (cliente) {
        const mensagemPersonalizada = substituirVariaveis(mensagem, { cliente });

        setTimeout(() => {
          enviarWhatsApp(cliente.telefone, mensagemPersonalizada);
        }, index * 500);
      }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <MessageCircle size={24} className="text-green-600" />
            Enviar Promoção via WhatsApp
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Template
              </label>
              {templates.length > 0 ? (
                <select
                  value={templateSelecionado}
                  onChange={(e) => setTemplateSelecionado(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.nome}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-gray-500">Nenhum template de promoção cadastrado</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Produto
              </label>
              <select
                value={produtoSelecionado}
                onChange={(e) => setProdutoSelecionado(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="">Selecione um produto...</option>
                {produtos.map((produto) => (
                  <option key={produto.id} value={produto.id}>
                    {produto.nome} - R$ {produto.precoVenda.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Promocional (opcional)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={valorPromocional}
                onChange={(e) => setValorPromocional(e.target.value)}
                placeholder="Deixe vazio para usar preço padrão"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mensagem (edite se necessário)
              </label>
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 font-mono text-sm"
                placeholder="Selecione um template e produto..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {mensagem.length} caracteres
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Clientes ({clientesSelecionados.length} selecionados)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selecionarTodos}
                  onChange={(e) => handleSelecionarTodos(e.target.checked)}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                Selecionar todos
              </label>
            </div>

            <div className="border border-gray-300 rounded-lg max-h-96 overflow-y-auto">
              {clientes.map((cliente) => (
                <label
                  key={cliente.id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                >
                  <input
                    type="checkbox"
                    checked={clientesSelecionados.includes(cliente.id!)}
                    onChange={() => handleToggleCliente(cliente.id!)}
                    className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{cliente.nome}</p>
                    <p className="text-xs text-gray-500">{cliente.telefone}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6 pt-4 border-t">
          <button
            onClick={handleEnviarParaTodos}
            disabled={clientesSelecionados.length === 0 || !mensagem.trim()}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Send size={20} />
            Enviar para {clientesSelecionados.length} cliente(s)
          </button>
          <button
            onClick={onClose}
            className="px-6 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
