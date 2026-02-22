import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Produto } from '../types';

const COLLECTION = 'produtos';

export const produtoService = {
  async getAll(): Promise<Produto[]> {
    const q = query(collection(db, COLLECTION), orderBy('nome'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCadastro: doc.data().dataCadastro?.toDate() || new Date()
    } as Produto));
  },

  async getById(id: string): Promise<Produto | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataCadastro: docSnap.data().dataCadastro?.toDate() || new Date()
      } as Produto;
    }
    return null;
  },

  async create(produto: Omit<Produto, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...produto,
      dataCadastro: new Date(),
      estoque: produto.estoque || 0
    });
    return docRef.id;
  },

  async update(id: string, produto: Partial<Produto>): Promise<void> {
    const docRef = doc(db, COLLECTION, id);
    await updateDoc(docRef, { ...produto });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  },

  async atualizarEstoque(id: string, quantidade: number): Promise<void> {
    const produto = await this.getById(id);
    if (produto) {
      const novoEstoque = produto.estoque + quantidade;
      await this.update(id, { estoque: novoEstoque });
    }
  }
};
