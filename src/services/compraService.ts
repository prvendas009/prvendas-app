import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Compra, PagamentoCompra, ParcelaCompra } from '../types';
import { produtoService } from './produtoService';

const COLLECTION = 'compras';
const PAGAMENTOS_COLLECTION = 'pagamentosCompras';
const PARCELAS_COLLECTION = 'parcelasCompras';

export const compraService = {
  async getAll(): Promise<Compra[]> {
    const q = query(collection(db, COLLECTION), orderBy('dataCompra', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCompra: doc.data().dataCompra?.toDate() || new Date()
    } as Compra));
  },

  async getById(id: string): Promise<Compra | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataCompra: docSnap.data().dataCompra?.toDate() || new Date()
      } as Compra;
    }
    return null;
  },

  async getByFornecedor(fornecedorId: string): Promise<Compra[]> {
    const q = query(collection(db, COLLECTION), where('fornecedorId', '==', fornecedorId), orderBy('dataCompra', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCompra: doc.data().dataCompra?.toDate() || new Date()
    } as Compra));
  },

  async create(compra: Omit<Compra, 'id'>): Promise<string> {
    for (const item of compra.itens) {
      await produtoService.atualizarEstoque(item.produtoId, item.quantidade);
    }

    const { parcelas, ...compraData } = compra;
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...compraData,
      dataCompra: new Date()
    });

    if (parcelas && parcelas.length > 0) {
      for (const parcela of parcelas) {
        await addDoc(collection(db, PARCELAS_COLLECTION), {
          ...parcela,
          compraId: docRef.id,
          nomeFornecedor: compra.nomeFornecedor
        });
      }
    }

    return docRef.id;
  },

  async update(id: string, compraAtualizada: Partial<Compra>): Promise<void> {
    const { parcelas, ...compraData } = compraAtualizada;
    await updateDoc(doc(db, COLLECTION, id), compraData);

    if (parcelas) {
      const q = query(collection(db, PARCELAS_COLLECTION), where('compraId', '==', id));
      const snapshot = await getDocs(q);
      for (const docSnap of snapshot.docs) {
        await deleteDoc(doc(db, PARCELAS_COLLECTION, docSnap.id));
      }

      for (const parcela of parcelas) {
        await addDoc(collection(db, PARCELAS_COLLECTION), {
          ...parcela,
          compraId: id
        });
      }
    }
  },

  async registrarPagamento(pagamento: Omit<PagamentoCompra, 'id'>): Promise<void> {
    await addDoc(collection(db, PAGAMENTOS_COLLECTION), {
      ...pagamento,
      dataPagamento: new Date()
    });

    const compra = await this.getById(pagamento.compraId);
    if (compra) {
      const novoPago = compra.pago + pagamento.valor;
      const novoResto = compra.total - novoPago;
      const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

      await updateDoc(doc(db, COLLECTION, pagamento.compraId), {
        pago: novoPago,
        resto: novoResto,
        status: novoStatus
      });
    }
  },

  async getPagamentos(compraId: string): Promise<PagamentoCompra[]> {
    const q = query(collection(db, PAGAMENTOS_COLLECTION), where('compraId', '==', compraId), orderBy('dataPagamento', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataPagamento: doc.data().dataPagamento?.toDate() || new Date()
    } as PagamentoCompra));
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  },

  async getParcelas(compraId: string): Promise<ParcelaCompra[]> {
    const q = query(collection(db, PARCELAS_COLLECTION), where('compraId', '==', compraId), orderBy('numeroParcela'));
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
      } as ParcelaCompra;
    });
  },

  async getAllParcelas(): Promise<ParcelaCompra[]> {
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
      } as ParcelaCompra;
    });
  },

  async pagarParcela(parcelaId: string, compraId: string, fornecedorId: string, valorPago?: number, novaDataVencimento?: Date, criarNovaParcela?: boolean, editarValorPago?: boolean): Promise<void> {
    const parcelaRef = doc(db, PARCELAS_COLLECTION, parcelaId);
    const parcelaDoc = await getDoc(parcelaRef);

    if (!parcelaDoc.exists()) return;

    const parcela = parcelaDoc.data() as ParcelaCompra;

    if (editarValorPago && valorPago !== undefined) {
      const valorAnterior = parcela.valorPago;
      const diferencaPaga = valorPago - valorAnterior;
      const novoStatus = valorPago >= parcela.valorParcela ? 'pago' : 'pendente';

      await updateDoc(parcelaRef, {
        valorPago: valorPago,
        dataPagamento: novoStatus === 'pago' ? new Date() : (valorPago > 0 ? new Date() : null),
        status: novoStatus
      });

      const compra = await this.getById(compraId);
      if (compra) {
        const novoPago = compra.pago + diferencaPaga;
        const novoResto = compra.total - novoPago;
        const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

        await updateDoc(doc(db, COLLECTION, compraId), {
          pago: novoPago,
          resto: novoResto,
          status: novoStatus
        });
      }
    } else if (criarNovaParcela && novaDataVencimento && valorPago !== undefined) {
      const novoValorPago = parcela.valorPago + valorPago;
      const valorRestante = Math.round((parcela.valorParcela - novoValorPago) * 100) / 100;

      if (valorRestante > 0.01) {
        const compra = await this.getById(compraId);
        const todasParcelas = await this.getParcelas(compraId);
        const maiorNumeroParcela = Math.max(...todasParcelas.map(p => p.numeroParcela));

        await updateDoc(parcelaRef, {
          valorParcela: novoValorPago,
          valorPago: novoValorPago,
          dataPagamento: new Date(),
          status: 'pago'
        });

        await addDoc(collection(db, PARCELAS_COLLECTION), {
          compraId,
          fornecedorId,
          nomeFornecedor: compra?.nomeFornecedor || '',
          numeroParcela: maiorNumeroParcela + 1,
          valorParcela: valorRestante,
          valorPago: 0,
          dataVencimento: novaDataVencimento,
          status: 'pendente'
        });

        const compraAtual = await this.getById(compraId);
        if (compraAtual) {
          const novoPago = compraAtual.pago + valorPago;
          const novoResto = compraAtual.total - novoPago;
          const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

          await updateDoc(doc(db, COLLECTION, compraId), {
            pago: novoPago,
            resto: novoResto,
            status: novoStatus
          });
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

      const compra = await this.getById(compraId);
      if (compra) {
        const novoPago = compra.pago + valorPagar;
        const novoResto = compra.total - novoPago;
        const novoStatus = novoResto <= 0 ? 'pago' : novoPago > 0 ? 'parcial' : 'fiado';

        await updateDoc(doc(db, COLLECTION, compraId), {
          pago: novoPago,
          resto: novoResto,
          status: novoStatus
        });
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

  async excluirParcela(parcelaId: string, compraId: string, fornecedorId: string): Promise<void> {
    const parcelaRef = doc(db, PARCELAS_COLLECTION, parcelaId);
    const parcelaDoc = await getDoc(parcelaRef);

    if (!parcelaDoc.exists()) return;

    const parcela = parcelaDoc.data() as ParcelaCompra;
    const valorRestante = parcela.valorParcela - parcela.valorPago;

    await deleteDoc(parcelaRef);

    const compra = await this.getById(compraId);
    if (compra) {
      const novoTotal = compra.total - parcela.valorParcela;
      const novoResto = compra.resto - valorRestante;
      const novoStatus = novoResto <= 0 ? 'pago' : compra.pago > 0 ? 'parcial' : 'fiado';

      await updateDoc(doc(db, COLLECTION, compraId), {
        total: novoTotal,
        resto: novoResto,
        status: novoStatus
      });
    }
  }
};
