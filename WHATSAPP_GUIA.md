# Guia de Uso - Sistema de Mensagens WhatsApp

## Visão Geral

O sistema de mensagens WhatsApp integrado permite enviar lembretes de vencimento de parcelas e promoções de produtos diretamente para os clientes através do WhatsApp.

## Funcionalidades Principais

### 1. Templates de Mensagens

Acesse o menu **WhatsApp** para gerenciar templates de mensagens.

#### Tipos de Templates:
- **Vencimento de Parcela**: Para lembrar clientes sobre parcelas a vencer
- **Promoção**: Para divulgar produtos e ofertas especiais

#### Variáveis Disponíveis:

**Para Templates de Vencimento:**
- `{NOME_CLIENTE}` - Nome do cliente
- `{NUMERO_PARCELA}` - Número da parcela
- `{VALOR_PARCELA}` - Valor total da parcela
- `{VALOR_RESTANTE}` - Valor restante a pagar
- `{DATA_VENCIMENTO}` - Data de vencimento da parcela

**Para Templates de Promoção:**
- `{NOME_CLIENTE}` - Nome do cliente
- `{NOME_PRODUTO}` - Nome do produto
- `{PRECO_PRODUTO}` - Preço do produto
- `{CATEGORIA_PRODUTO}` - Categoria do produto
- `{VALOR}` - Valor promocional (se informado)

### 2. Enviar Mensagens de Vencimento

**Passo a Passo:**

1. Acesse **Contas a Receber**
2. Localize a parcela com status **PENDENTE**
3. Clique no ícone do WhatsApp (verde) ao lado da parcela
4. No modal que abrir:
   - Verifique as informações do cliente e da parcela
   - Selecione um template de mensagem
   - Edite a mensagem se necessário
   - Clique em "Enviar pelo WhatsApp"
5. O WhatsApp Web/App será aberto automaticamente com a mensagem pronta

### 3. Enviar Promoções

**Passo a Passo:**

1. Acesse **Produtos**
2. Clique no botão "Enviar Promoção"
3. No modal que abrir:
   - Selecione um template de promoção
   - Escolha o produto que deseja promover
   - Informe um valor promocional (opcional)
   - Selecione os clientes que receberão a mensagem
   - Use "Selecionar todos" para enviar para todos os clientes
   - Revise a mensagem gerada
   - Clique em "Enviar para X cliente(s)"
4. O WhatsApp Web/App abrirá uma conversa para cada cliente selecionado

### 4. Criar e Editar Templates

**Criar Novo Template:**

1. Acesse o menu **WhatsApp**
2. Clique em "Novo Template"
3. Preencha:
   - Nome do Template
   - Tipo (Vencimento ou Promoção)
   - Mensagem (use as variáveis disponíveis)
4. Marque como "Ativo" se quiser usar imediatamente
5. Clique em "Salvar Template"

**Dicas:**
- Use o botão "Usar template padrão" para começar com um modelo
- Clique nas variáveis disponíveis para inseri-las na mensagem
- Templates inativos não aparecem para seleção no envio

## Templates Padrão

O sistema já vem com 4 templates pré-configurados:

### Vencimento:
1. **Lembrete Amigável** - Mensagem informal e cordial
2. **Lembrete Formal** - Mensagem profissional

### Promoção:
1. **Promoção Destaque** - Destaque para ofertas especiais
2. **Novidade na Loja** - Divulgação de novos produtos

## Importante

- O número do WhatsApp é obtido do campo "Telefone" cadastrado no cliente
- As mensagens abrem no WhatsApp Web/App, você ainda precisa clicar em enviar
- Para enviar para múltiplos clientes, uma aba será aberta para cada um
- Recomenda-se enviar em lotes pequenos para não sobrecarregar o navegador
- As variáveis são substituídas automaticamente pelos dados reais

## Exemplos de Uso

### Exemplo 1: Lembrete de Vencimento
Cliente: João Silva
Parcela: 2/3
Valor: R$ 150,00
Vencimento: 15/03/2026

**Mensagem enviada:**
```
Olá João Silva! 😊

Tudo bem? Passando para lembrá-lo(a) que a parcela 2 vence em 15/03/2026.

💰 Valor: R$ 150.00
📅 Vencimento: 15/03/2026

Qualquer dúvida, estamos à disposição!

PR Variedades - Obrigado pela preferência! 🙏
```

### Exemplo 2: Promoção de Produto
Cliente: Maria Santos
Produto: Panela de Pressão
Preço: R$ 89,90

**Mensagem enviada:**
```
🎉 PROMOÇÃO ESPECIAL! 🎉

Olá Maria Santos!

Temos uma oferta imperdível para você:

✨ Panela de Pressão
💰 Por apenas: R$ 89.90

Aproveite esta condição exclusiva!

📍 PR Variedades
Entre em contato e garanta o seu!
```

## Suporte

Para qualquer dúvida sobre o sistema de mensagens WhatsApp, consulte este guia ou entre em contato com o suporte técnico.
