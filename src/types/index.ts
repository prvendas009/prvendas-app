export interface Cliente {
  id?: string;
  nome: string;
  telefone: string;
  email?: string;
  endereco?: string;
  cpf?: string;
  dataCadastro: Date;
  debito: number;
}

export interface Produto {
  id?: string;
  nome: string;
  descricao?: string;
  categoria: string;
  precoCompra: number;
  precoVenda: number;
  estoque: number;
  estoqueMinimo: number;
  fornecedorId?: string;
  dataCadastro: Date;
}

export interface Fornecedor {
  id?: string;
  nome: string;
  cnpj?: string;
  telefone: string;
  email?: string;
  endereco?: string;
  dataCadastro: Date;
}

export interface ItemVenda {
  produtoId: string;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export type FormaPagamento = 'dinheiro' | 'pix' | 'debito' | 'credito';

export interface ParcelaVenda {
  id?: string;
  vendaId: string;
  clienteId: string;
  nomeCliente?: string;
  numeroParcela: number;
  valorParcela: number;
  valorPago: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: 'pendente' | 'pago' | 'vencido';
  formaPagamento?: FormaPagamento;
}

export interface Venda {
  id?: string;
  clienteId: string;
  nomeCliente: string;
  itens: ItemVenda[];
  total: number;
  pago: number;
  resto: number;
  fiado: boolean;
  dataVenda: Date;
  status: 'pago' | 'parcial' | 'fiado';
  numeroParcelas: number;
  parcelas?: ParcelaVenda[];
  formaPagamento: FormaPagamento;
}

export interface PagamentoVenda {
  id?: string;
  vendaId: string;
  clienteId: string;
  valor: number;
  dataPagamento: Date;
  observacao?: string;
  parcelaId?: string;
}

export interface ItemCompra {
  produtoId: string;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface ParcelaCompra {
  id?: string;
  compraId: string;
  fornecedorId: string;
  nomeFornecedor?: string;
  numeroParcela: number;
  valorParcela: number;
  valorPago: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: 'pendente' | 'pago' | 'vencido';
  formaPagamento?: FormaPagamento;
}

export interface Compra {
  id?: string;
  fornecedorId: string;
  nomeFornecedor: string;
  itens: ItemCompra[];
  total: number;
  pago: number;
  resto: number;
  fiado: boolean;
  dataCompra: Date;
  status: 'pago' | 'parcial' | 'fiado';
  numeroParcelas: number;
  parcelas?: ParcelaCompra[];
  formaPagamento: FormaPagamento;
}

export interface PagamentoCompra {
  id?: string;
  compraId: string;
  fornecedorId: string;
  valor: number;
  dataPagamento: Date;
  observacao?: string;
  parcelaId?: string;
}

export type TipoTemplate = 'vencimento' | 'promocao' | 'informativo';

export interface TemplateWhatsApp {
  id?: string;
  nome: string;
  tipo: TipoTemplate;
  mensagem: string;
  ativo: boolean;
  dataCriacao: Date;
}
