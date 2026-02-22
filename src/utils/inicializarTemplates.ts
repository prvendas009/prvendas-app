import { templateWhatsAppService } from '../services/templateWhatsAppService';

export const inicializarTemplatesPadrao = async () => {
  const templatesExistentes = await templateWhatsAppService.getAll();

  if (templatesExistentes.length === 0) {
    const templatesVencimento = [
      {
        nome: 'Lembrete Amigável',
        tipo: 'vencimento' as const,
        mensagem: `Olá {NOME_CLIENTE}! 😊

Tudo bem? Passando para lembrá-lo(a) que a parcela {NUMERO_PARCELA} vence em {DATA_VENCIMENTO}.

💰 Valor: {VALOR_PARCELA}
📅 Vencimento: {DATA_VENCIMENTO}

Qualquer dúvida, estamos à disposição!

*PR Variedades* - Obrigado pela preferência! 🙏`,
        ativo: true,
        dataCriacao: new Date()
      },
      {
        nome: 'Lembrete Formal',
        tipo: 'vencimento' as const,
        mensagem: `Prezado(a) {NOME_CLIENTE},

Informamos que a parcela {NUMERO_PARCELA} no valor de {VALOR_PARCELA} vence em {DATA_VENCIMENTO}.

Valor restante: {VALOR_RESTANTE}

Para pagamento, entre em contato.

Atenciosamente,
PR Variedades`,
        ativo: true,
        dataCriacao: new Date()
      }
    ];

    const templatesPromocao = [
      {
        nome: 'Promoção Destaque',
        tipo: 'promocao' as const,
        mensagem: `🎉 PROMOÇÃO ESPECIAL! 🎉

Olá {NOME_CLIENTE}!

Temos uma oferta imperdível para você:

✨ {NOME_PRODUTO}
💰 Por apenas: {PRECO_PRODUTO}

Aproveite esta condição exclusiva!

📍 PR Variedades
Entre em contato e garanta o seu!`,
        ativo: true,
        dataCriacao: new Date()
      },
      {
        nome: 'Novidade na Loja',
        tipo: 'promocao' as const,
        mensagem: `Olá {NOME_CLIENTE}! 👋

Chegou novidade na PR Variedades!

🆕 {NOME_PRODUTO}
💵 {PRECO_PRODUTO}

Categoria: {CATEGORIA_PRODUTO}

Venha conferir! Estamos te esperando! 😊`,
        ativo: true,
        dataCriacao: new Date()
      }
    ];

    for (const template of [...templatesVencimento, ...templatesPromocao]) {
      await templateWhatsAppService.create(template);
    }
  }
};
