// src/firebase.js

import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Tu configuración de Firebase
const firebaseConfig = {

}

// Inicializa Firebase
const firebaseApp = initializeApp(firebaseConfig)

// Exporta las instancias de los servicios para que el resto de la app los use
export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)