import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Cliente } from '../types';

const COLLECTION = 'clientes';

export const clienteService = {
  async getAll(): Promise<Cliente[]> {
    const q = query(collection(db, COLLECTION), orderBy('nome'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCadastro: doc.data().dataCadastro?.toDate() || new Date()
    } as Cliente));
  },

  async getById(id: string): Promise<Cliente | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataCadastro: docSnap.data().dataCadastro?.toDate() || new Date()
      } as Cliente;
    }
    return null;
  },

  async create(cliente: Omit<Cliente, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...cliente,
      dataCadastro: new Date(),
      debito: cliente.debito || 0
    });
    return docRef.id;
  },

  async update(id: string, cliente: Partial<Cliente>): Promise<void> {
    const docRef = doc(db, COLLECTION, id);
    await updateDoc(docRef, { ...cliente });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  },

  async atualizarDebito(id: string, valor: number): Promise<void> {
    const cliente = await this.getById(id);
    if (cliente) {
      const novoDebito = (cliente.debito || 0) + valor;
      await this.update(id, { debito: novoDebito });
    }
  }
};
