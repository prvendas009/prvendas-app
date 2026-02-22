import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Fornecedor } from '../types';

const COLLECTION = 'fornecedores';

export const fornecedorService = {
  async getAll(): Promise<Fornecedor[]> {
    const q = query(collection(db, COLLECTION), orderBy('nome'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCadastro: doc.data().dataCadastro?.toDate() || new Date()
    } as Fornecedor));
  },

  async getById(id: string): Promise<Fornecedor | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataCadastro: docSnap.data().dataCadastro?.toDate() || new Date()
      } as Fornecedor;
    }
    return null;
  },

  async create(fornecedor: Omit<Fornecedor, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...fornecedor,
      dataCadastro: new Date()
    });
    return docRef.id;
  },

  async update(id: string, fornecedor: Partial<Fornecedor>): Promise<void> {
    const docRef = doc(db, COLLECTION, id);
    await updateDoc(docRef, { ...fornecedor });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  }
};
