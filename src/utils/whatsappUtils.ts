import { Cliente, ParcelaVenda, Produto } from '../types';

export const formatarTelefoneWhatsApp = (telefone: string): string => {
  const numeroLimpo = telefone.replace(/\D/g, '');

  if (!numeroLimpo.startsWith('55')) {
    return '55' + numeroLimpo;
  }

  return numeroLimpo;
};

export const substituirVariaveis = (
  template: string,
  dados: {
    cliente?: Cliente;
    parcela?: ParcelaVenda;
    produto?: Produto;
    valor?: number;
    dataVencimento?: Date;
  }
): string => {
  let mensagem = template;

  if (dados.cliente) {
    mensagem = mensagem.replace(/\{NOME_CLIENTE\}/g, dados.cliente.nome);
    mensagem = mensagem.replace(/\{TELEFONE_CLIENTE\}/g, dados.cliente.telefone);
  }

  if (dados.parcela) {
    mensagem = mensagem.replace(/\{NUMERO_PARCELA\}/g, dados.parcela.numeroParcela.toString());
    mensagem = mensagem.replace(/\{VALOR_PARCELA\}/g, `R$ ${dados.parcela.valorParcela.toFixed(2)}`);
    mensagem = mensagem.replace(/\{VALOR_RESTANTE\}/g, `R$ ${(dados.parcela.valorParcela - dados.parcela.valorPago).toFixed(2)}`);
    mensagem = mensagem.replace(/\{DATA_VENCIMENTO\}/g, dados.parcela.dataVencimento.toLocaleDateString('pt-BR'));
  }

  if (dados.produto) {
    mensagem = mensagem.replace(/\{NOME_PRODUTO\}/g, dados.produto.nome);
    mensagem = mensagem.replace(/\{PRECO_PRODUTO\}/g, `R$ ${dados.produto.precoVenda.toFixed(2)}`);
    mensagem = mensagem.replace(/\{CATEGORIA_PRODUTO\}/g, dados.produto.categoria);
  }

  if (dados.valor !== undefined) {
    mensagem = mensagem.replace(/\{VALOR\}/g, `R$ ${dados.valor.toFixed(2)}`);
  }

  if (dados.dataVencimento) {
    mensagem = mensagem.replace(/\{DATA_VENCIMENTO\}/g, dados.dataVencimento.toLocaleDateString('pt-BR'));
  }

  return mensagem;
};

export const enviarWhatsApp = (telefone: string, mensagem: string): void => {
  const numeroFormatado = formatarTelefoneWhatsApp(telefone);
  const mensagemEncoded = encodeURIComponent(mensagem);
  const url = `https://wa.me/${numeroFormatado}?text=${mensagemEncoded}`;

  window.open(url, '_blank');
};
