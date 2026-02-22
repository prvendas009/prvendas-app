import { useState, useEffect } from 'react';
import { X, MessageCircle, Send } from 'lucide-react';
import { Cliente, ParcelaVenda, TemplateWhatsApp } from '../types';
import { templateWhatsAppService } from '../services/templateWhatsAppService';
import { substituirVariaveis, enviarWhatsApp } from '../utils/whatsappUtils';

interface EnviarWhatsAppModalProps {
  cliente: Cliente;
  parcela: ParcelaVenda;
  onClose: () => void;
}

export function EnviarWhatsAppModal({ cliente, parcela, onClose }: EnviarWhatsAppModalProps) {
  const [templates, setTemplates] = useState<TemplateWhatsApp[]>([]);
  const [templateSelecionado, setTemplateSelecionado] = useState<string>('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    const data = await templateWhatsAppService.getByTipo('vencimento');
    setTemplates(data);

    if (data.length > 0) {
      const primeiroTemplate = data[0];
      setTemplateSelecionado(primeiroTemplate.id!);
      gerarMensagem(primeiroTemplate.mensagem);
    }
  };

  const gerarMensagem = (templateMensagem: string) => {
    const mensagemGerada = substituirVariaveis(templateMensagem, {
      cliente,
      parcela
    });
    setMensagem(mensagemGerada);
  };

  const handleTemplateChange = (templateId: string) => {
    setTemplateSelecionado(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template) {
      gerarMensagem(template.mensagem);
    }
  };

  const handleEnviar = () => {
    if (!mensagem.trim()) {
      alert('Digite uma mensagem antes de enviar!');
      return;
    }

    enviarWhatsApp(cliente.telefone, mensagem);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <MessageCircle size={24} className="text-green-600" />
            Enviar Mensagem WhatsApp
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg mb-4">
          <h4 className="font-semibold text-gray-800 mb-2">Informações do Cliente</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Nome:</span>
              <span className="ml-2 font-medium">{cliente.nome}</span>
            </div>
            <div>
              <span className="text-gray-600">Telefone:</span>
              <span className="ml-2 font-medium">{cliente.telefone}</span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg mb-4">
          <h4 className="font-semibold text-gray-800 mb-2">Informações da Parcela</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-600">Número:</span>
              <span className="ml-2 font-medium">{parcela.numeroParcela}</span>
            </div>
            <div>
              <span className="text-gray-600">Valor:</span>
              <span className="ml-2 font-medium">R$ {parcela.valorParcela.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-gray-600">Vencimento:</span>
              <span className="ml-2 font-medium">{parcela.dataVencimento.toLocaleDateString('pt-BR')}</span>
            </div>
            <div>
              <span className="text-gray-600">Restante:</span>
              <span className="ml-2 font-medium text-red-600">R$ {(parcela.valorParcela - parcela.valorPago).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {templates.length > 0 ? (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecione um Template
              </label>
              <select
                value={templateSelecionado}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mensagem (edite se necessário)
              </label>
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={10}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 font-mono text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                {mensagem.length} caracteres
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleEnviar}
                className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 font-semibold"
              >
                <Send size={20} />
                Enviar pelo WhatsApp
              </button>
              <button
                onClick={onClose}
                className="px-6 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition"
              >
                Cancelar
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">Nenhum template de vencimento cadastrado.</p>
            <p className="text-sm text-gray-500">
              Crie um template primeiro na página de Templates WhatsApp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
