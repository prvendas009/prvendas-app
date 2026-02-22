import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { TemplateWhatsApp } from '../types';

const COLLECTION = 'templatesWhatsApp';

export const templateWhatsAppService = {
  async getAll(): Promise<TemplateWhatsApp[]> {
    const q = query(collection(db, COLLECTION), orderBy('dataCriacao', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCriacao: doc.data().dataCriacao?.toDate() || new Date()
    } as TemplateWhatsApp));
  },

  async getByTipo(tipo: 'vencimento' | 'promocao' | 'informativo'): Promise<TemplateWhatsApp[]> {
    const q = query(collection(db, COLLECTION), where('tipo', '==', tipo), where('ativo', '==', true));
    const snapshot = await getDocs(q);
    const templates = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dataCriacao: doc.data().dataCriacao?.toDate() || new Date()
    } as TemplateWhatsApp));

    return templates.sort((a, b) => b.dataCriacao.getTime() - a.dataCriacao.getTime());
  },

  async getById(id: string): Promise<TemplateWhatsApp | null> {
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        dataCriacao: docSnap.data().dataCriacao?.toDate() || new Date()
      } as TemplateWhatsApp;
    }
    return null;
  },

  async create(template: Omit<TemplateWhatsApp, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...template,
      dataCriacao: new Date()
    });
    return docRef.id;
  },

  async update(id: string, template: Partial<TemplateWhatsApp>): Promise<void> {
    const docRef = doc(db, COLLECTION, id);
    await updateDoc(docRef, { ...template });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTION, id));
  }
};
