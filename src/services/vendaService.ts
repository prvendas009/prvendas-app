import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Venda, PagamentoVenda, ParcelaVenda } from '../types';
import { produtoService } from './produtoService';
import { clienteService } from './clienteService';

const COLLECTION = 'vendas';
const PAGAMENTOS_COLLECTION = 'pagamentosVendas';
const PARCELAS_COLLECTION = 'parcelasVendas';

export const vendaService = {
  async getAll(): Promise<Venda[]> {
    const q = query(collection(db, COLLECTION), orderBy('dataVenda', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataVenda: doc.data().dataVenda?.toDate() || new Date()
    } as Venda));
  },

  async getById(id: string): Promise<Venda | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataVenda: docSnap.data().dataVenda?.toDate() || new Date()
      } as Venda;
    }
    return null;
  },

  async getByCliente(clienteId: string): Promise<Venda[]> {
    const q = query(collection(db, COLLECTION), where('clienteId', '==', clienteId), orderBy('dataVenda', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataVenda: doc.data().dataVenda?.toDate() || new Date()
    } as Venda));
  },

  async create(venda: Omit<Venda, 'id'>): Promise<string> {
    for (const item of venda.itens) {
      await produtoService.atualizarEstoque(item.produtoId, -item.quantidade);
    }

    if (venda.fiado || venda.resto > 0) {
      await clienteService.atualizarDebito(venda.clienteId, venda.resto);
    }

    const { parcelas, ...vendaData } = venda;
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...vendaData,
      dataVenda: new Date()
    });

    if (parcelas && parcelas.length > 0) {
      for (const parcela of parcelas) {
        await addDoc(collection(db, PARCELAS_COLLECTION), {
          ...parcela,
          vendaId: docRef.id,
          nomeCliente: venda.nomeCliente
        });
      }
    }

    return docRef.id;
  },

  async update(id: string, vendaAtualizada: Partial<Venda>): Promise<void> {
    const { parcelas, ...vendaData } = vendaAtualizada;
    await updateDoc(doc(db, COLLECTION, id), vendaData);

    if (parcelas) {
      const q = query(collection(db, PARCELAS_COLLECTION), where('vendaId', '==', id));
      const snapshot = await getDocs(q);
      for (const docSnap of snapshot.docs) {
        await deleteDoc(doc(db, PARCELAS_COLLECTION, docSnap.id));
      }

      for (const parcela of parcelas) {
        await addDoc(collection(db, PARCELAS_COLLECTION), {
          ...parcela,
          vendaId: id
        });
      }
    }
  },

  async registrarPagamento(pagamento: Omit<PagamentoVenda, 'id'>): Promise<void> {
    await addDoc(collection(db, PAGAMENTOS_COLLECTION), {
      ...pagamento,
      dataPagamento: new Date()
    });

    const venda = await this.getById(pagamento.vendaId);
    if (venda) {
      const novoPago = venda.pago + pagamento.valor;
      const novoResto = venda.total - novoPago;
      const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

      await updateDoc(doc(db, COLLECTION, pagamento.vendaId), {
        pago: novoPago,
        resto: novoResto,
        status: novoStatus
      });

      await clienteService.atualizarDebito(pagamento.clienteId, -pagamento.valor);
    }
  },

  async getPagamentos(vendaId: string): Promise<PagamentoVenda[]> {
    const q = query(collection(db, PAGAMENTOS_COLLECTION), where('vendaId', '==', vendaId), orderBy('dataPagamento', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataPagamento: doc.data().dataPagamento?.toDate() || new Date()
    } as PagamentoVenda));
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  },

  async getParcelas(vendaId: string): Promise<ParcelaVenda[]> {
    const q = query(collection(db, PARCELAS_COLLECTION), where('vendaId', '==', vendaId), orderBy('numeroParcela'));
    const snapshot = await getDocs(q);
    const hoje = new Date();

    return snapshot.docs.map(doc => {
      const data = doc.data();
      const dataVencimento = data.dataVencimento?.toDate() || new Date();
      let status = data.status;

      if (status === 'pendente' && dataVencimento < hoje) {
        status = 'vencido';
      }

      return {
        id: doc.id,
        ...data,
        dataVencimento,
        dataPagamento: data.dataPagamento?.toDate(),
        status
      } as ParcelaVenda;
    });
  },

  async getAllParcelas(): Promise<ParcelaVenda[]> {
    const q = query(collection(db, PARCELAS_COLLECTION), orderBy('dataVencimento'));
    const snapshot = await getDocs(q);
    const hoje = new Date();

    return snapshot.docs.map(doc => {
      const data = doc.data();
      const dataVencimento = data.dataVencimento?.toDate() || new Date();
      let status = data.status;

      if (status === 'pendente' && dataVencimento < hoje) {
        status = 'vencido';
      }

      return {
        id: doc.id,
        ...data,
        dataVencimento,
        dataPagamento: data.dataPagamento?.toDate(),
        status
      } as ParcelaVenda;
    });
  },

  async pagarParcela(parcelaId: string, vendaId: string, clienteId: string, valorPago?: number, novaDataVencimento?: Date, criarNovaParcela?: boolean, editarValorPago?: boolean): Promise<void> {
    const parcelaRef = doc(db, PARCELAS_COLLECTION, parcelaId);
    const parcelaDoc = await getDoc(parcelaRef);

    if (!parcelaDoc.exists()) return;

    const parcela = parcelaDoc.data() as ParcelaVenda;

    if (editarValorPago && valorPago !== undefined) {
      const valorAnterior = parcela.valorPago;
      const diferencaPaga = valorPago - valorAnterior;
      const novoStatus = valorPago >= parcela.valorParcela ? 'pago' : 'pendente';

      await updateDoc(parcelaRef, {
        valorPago: valorPago,
        dataPagamento: novoStatus === 'pago' ? new Date() : (valorPago > 0 ? new Date() : null),
        status: novoStatus
      });

      const venda = await this.getById(vendaId);
      if (venda) {
        const novoPago = venda.pago + diferencaPaga;
        const novoResto = venda.total - novoPago;
        const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

        await updateDoc(doc(db, COLLECTION, vendaId), {
          pago: novoPago,
          resto: novoResto,
          status: novoStatus
        });

        if (diferencaPaga !== 0) {
          await clienteService.atualizarDebito(clienteId, -diferencaPaga);
        }
      }
    } else if (criarNovaParcela && novaDataVencimento && valorPago !== undefined) {
      const novoValorPago = parcela.valorPago + valorPago;
      const valorRestante = Math.round((parcela.valorParcela - novoValorPago) * 100) / 100;

      if (valorRestante > 0.01) {
        const venda = await this.getById(vendaId);
        const todasParcelas = await this.getParcelas(vendaId);
        const maiorNumeroParcela = Math.max(...todasParcelas.map(p => p.numeroParcela));

        await updateDoc(parcelaRef, {
          valorParcela: novoValorPago,
          valorPago: novoValorPago,
          dataPagamento: new Date(),
          status: 'pago'
        });

        await addDoc(collection(db, PARCELAS_COLLECTION), {
          vendaId,
          clienteId,
          nomeCliente: venda?.nomeCliente || '',
          numeroParcela: maiorNumeroParcela + 1,
          valorParcela: valorRestante,
          valorPago: 0,
          dataVencimento: novaDataVencimento,
          status: 'pendente'
        });

        const vendaAtual = await this.getById(vendaId);
        if (vendaAtual) {
          const novoPago = vendaAtual.pago + valorPago;
          const novoResto = vendaAtual.total - novoPago;
          const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

          await updateDoc(doc(db, COLLECTION, vendaId), {
            pago: novoPago,
            resto: novoResto,
            status: novoStatus
          });

          await clienteService.atualizarDebito(clienteId, -valorPago);
        }
      }
    } else {
      const valorPagar = valorPago !== undefined ? valorPago : (parcela.valorParcela - parcela.valorPago);
      const novoValorPago = parcela.valorPago + valorPagar;
      const novoStatus = novoValorPago >= parcela.valorParcela ? 'pago' : 'pendente';

      await updateDoc(parcelaRef, {
        valorPago: novoValorPago,
        dataPagamento: novoStatus === 'pago' ? new Date() : parcela.dataPagamento,
        status: novoStatus
      });

      const venda = await this.getById(vendaId);
      if (venda) {
        const novoPago = venda.pago + valorPagar;
        const novoResto = venda.total - novoPago;
        const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

        await updateDoc(doc(db, COLLECTION, vendaId), {
          pago: novoPago,
          resto: novoResto,
          status: novoStatus
        });

        await clienteService.atualizarDebito(clienteId, -valorPagar);
      }
    }
  },

  async adiarParcela(parcelaId: string, novaDataVencimento: Date): Promise<void> {
    const parcelaRef = doc(db, PARCELAS_COLLECTION, parcelaId);
    await updateDoc(parcelaRef, {
      dataVencimento: novaDataVencimento,
      status: 'pendente'
    });
  },

  async excluirParcela(parcelaId: string, vendaId: string, clienteId: string): Promise<void> {
    const parcelaRef = doc(db, PARCELAS_COLLECTION, parcelaId);
    const parcelaDoc = await getDoc(parcelaRef);

    if (!parcelaDoc.exists()) return;

    const parcela = parcelaDoc.data() as ParcelaVenda;
    const valorRestante = parcela.valorParcela - parcela.valorPago;

    await deleteDoc(parcelaRef);

    const venda = await this.getById(vendaId);
    if (venda) {
      const novoTotal = venda.total - parcela.valorParcela;
      const novoResto = venda.resto - valorRestante;
      const novoStatus = novoResto <= 0 ? 'pago' : venda.pago > 0 ? 'parcial' : 'fiado';

      await updateDoc(doc(db, COLLECTION, vendaId), {
        total: novoTotal,
        resto: novoResto,
        status: novoStatus
      });

      if (valorRestante > 0) {
        await clienteService.atualizarDebito(clienteId, -valorRestante);
      }
    }
  }
};
