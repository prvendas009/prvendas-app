import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB-UD9pNOSfD_cM99X-YtBhkXTpTBVRj8M",
  authDomain: "prvendas009-ce398.firebaseapp.com",
  projectId: "prvendas009-ce398",
  storageBucket: "prvendas009-ce398.firebasestorage.app",
  messagingSenderId: "283885715805",
  appId: "1:283885715805:web:1d07306d60aa2192b1e8b4",
  measurementId: "G-T77FVQMS4S"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
