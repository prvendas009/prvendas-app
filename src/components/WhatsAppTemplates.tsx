import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, MessageCircle, Copy } from 'lucide-react';
import { TemplateWhatsApp, TipoTemplate } from '../types';
import { templateWhatsAppService } from '../services/templateWhatsAppService';
import { inicializarTemplatesPadrao } from '../utils/inicializarTemplates';

export function WhatsAppTemplates() {
  const [templates, setTemplates] = useState<TemplateWhatsApp[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateWhatsApp | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    tipo: 'vencimento' as TipoTemplate,
    mensagem: '',
    ativo: true
  });

  useEffect(() => {
    initializeAndLoadTemplates();
  }, []);

  const initializeAndLoadTemplates = async () => {
    await inicializarTemplatesPadrao();
    loadTemplates();
  };

  const loadTemplates = async () => {
    const data = await templateWhatsAppService.getAll();
    setTemplates(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingTemplate) {
      await templateWhatsAppService.update(editingTemplate.id!, formData);
    } else {
      await templateWhatsAppService.create({
        ...formData,
        dataCriacao: new Date()
      });
    }

    resetForm();
    loadTemplates();
  };

  const handleEdit = (template: TemplateWhatsApp) => {
    setEditingTemplate(template);
    setFormData({
      nome: template.nome,
      tipo: template.tipo,
      mensagem: template.mensagem,
      ativo: template.ativo
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir este template?')) {
      await templateWhatsAppService.delete(id);
      loadTemplates();
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      tipo: 'vencimento',
      mensagem: '',
      ativo: true
    });
    setEditingTemplate(null);
    setShowForm(false);
  };

  const inserirVariavel = (variavel: string) => {
    setFormData({
      ...formData,
      mensagem: formData.mensagem + variavel
    });
  };

  const variaveisVencimento = [
    { nome: 'Nome do Cliente', valor: '{NOME_CLIENTE}' },
    { nome: 'Número da Parcela', valor: '{NUMERO_PARCELA}' },
    { nome: 'Valor da Parcela', valor: '{VALOR_PARCELA}' },
    { nome: 'Valor Restante', valor: '{VALOR_RESTANTE}' },
    { nome: 'Data de Vencimento', valor: '{DATA_VENCIMENTO}' }
  ];

  const variaveisPromocao = [
    { nome: 'Nome do Cliente', valor: '{NOME_CLIENTE}' },
    { nome: 'Nome do Produto', valor: '{NOME_PRODUTO}' },
    { nome: 'Preço do Produto', valor: '{PRECO_PRODUTO}' },
    { nome: 'Categoria', valor: '{CATEGORIA_PRODUTO}' },
    { nome: 'Valor', valor: '{VALOR}' }
  ];

  const variaveisInformativo = [
    { nome: 'Nome do Cliente', valor: '{NOME_CLIENTE}' }
  ];

  const templatesPadrao = {
    vencimento: `Olá {NOME_CLIENTE}!

Lembramos que a parcela {NUMERO_PARCELA} no valor de {VALOR_PARCELA} vence em {DATA_VENCIMENTO}.

Valor restante: {VALOR_RESTANTE}

PR Variedades agradece sua preferência!`,
    promocao: `Olá {NOME_CLIENTE}!

Temos uma promoção especial para você!

{NOME_PRODUTO}
Por apenas: {PRECO_PRODUTO}

Aproveite esta oferta exclusiva!

PR Variedades`,
    informativo: `Olá {NOME_CLIENTE}!

Gostaríamos de informar que estamos com novidades em nossa loja.

Venha nos visitar!

PR Variedades`
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Templates de WhatsApp</h2>
          <p className="text-gray-600 mt-1">Gerencie mensagens para vencimentos e promoções</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
        >
          <Plus size={20} />
          Novo Template
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <MessageCircle size={24} className="text-green-600" />
              {editingTemplate ? 'Editar Template' : 'Novo Template'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Template *</label>
                <input
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: Lembrete de Vencimento"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                <select
                  required
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value as TipoTemplate })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="vencimento">Vencimento de Parcela</option>
                  <option value="promocao">Promoção</option>
                  <option value="informativo">Informativo</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Mensagem *</label>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, mensagem: templatesPadrao[formData.tipo] })}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <Copy size={14} />
                  Usar template padrão
                </button>
              </div>
              <textarea
                required
                value={formData.mensagem}
                onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono text-sm"
                placeholder="Digite sua mensagem aqui..."
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Variáveis disponíveis (clique para inserir):</p>
              <div className="flex flex-wrap gap-2">
                {(formData.tipo === 'vencimento' ? variaveisVencimento : formData.tipo === 'promocao' ? variaveisPromocao : variaveisInformativo).map((variavel) => (
                  <button
                    key={variavel.valor}
                    type="button"
                    onClick={() => inserirVariavel(variavel.valor)}
                    className="px-3 py-1 bg-white border border-gray-300 rounded-lg text-xs hover:bg-gray-100 transition"
                  >
                    {variavel.nome}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="ativo"
                checked={formData.ativo}
                onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
              />
              <label htmlFor="ativo" className="text-sm font-medium text-gray-700">
                Template ativo
              </label>
            </div>

            <div className="flex gap-2 pt-4 border-t">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                {editingTemplate ? 'Atualizar' : 'Salvar'} Template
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MessageCircle size={20} className="text-red-600" />
            Templates de Vencimento
          </h3>
          <div className="space-y-3">
            {templates.filter(t => t.tipo === 'vencimento').map((template) => (
              <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:border-green-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{template.nome}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${template.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {template.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(template)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(template.id!)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                  {template.mensagem}
                </p>
              </div>
            ))}
            {templates.filter(t => t.tipo === 'vencimento').length === 0 && (
              <p className="text-gray-500 text-center py-8">Nenhum template de vencimento cadastrado</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MessageCircle size={20} className="text-blue-600" />
            Templates de Promoção
          </h3>
          <div className="space-y-3">
            {templates.filter(t => t.tipo === 'promocao').map((template) => (
              <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:border-green-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{template.nome}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${template.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {template.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(template)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(template.id!)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                  {template.mensagem}
                </p>
              </div>
            ))}
            {templates.filter(t => t.tipo === 'promocao').length === 0 && (
              <p className="text-gray-500 text-center py-8">Nenhum template de promoção cadastrado</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MessageCircle size={20} className="text-green-600" />
            Templates Informativos
          </h3>
          <div className="space-y-3">
            {templates.filter(t => t.tipo === 'informativo').map((template) => (
              <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:border-green-400 transition">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{template.nome}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${template.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {template.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(template)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(template.id!)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-2 rounded max-h-32 overflow-y-auto">
                  {template.mensagem}
                </p>
              </div>
            ))}
            {templates.filter(t => t.tipo === 'informativo').length === 0 && (
              <p className="text-gray-500 text-center py-8">Nenhum template informativo cadastrado</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
