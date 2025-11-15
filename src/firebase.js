// src/firebase.js

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCvr0lB_YFGfyMrKMf-GIrpsdaoCZIP7ns",
  authDomain: "plaformalicenciab.firebaseapp.com",
  projectId: "plaformalicenciab",
  storageBucket: "plaformalicenciab.firebasestorage.app",
  messagingSenderId: "263763295179",
  appId: "1:263763295179:web:793e6589bc619b9dd1d44e",
  measurementId: "G-H1SQKX61P8"
}

// Inicializa Firebase
const firebaseApp = initializeApp(firebaseConfig)

// Exporta las instancias de los servicios para que el resto de la app los use
export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)