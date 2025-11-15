// store/auth.js (Versión Corregida y Funcional)

import { defineStore } from 'pinia'
import { ref } from 'vue'

// --- 1. IMPORTA TODAS LAS FUNCIONES QUE NECESITAS ---
import { 
  getAuth, // <-- ¡Importa getAuth para usar la instancia!
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth'

import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore'

// --- 2. IMPORTA LAS INSTANCIAS CENTRALIZADAS ---
import { auth, db } from '../firebase' // <-- ¡LA CLAVE!

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = ref(false)

  const setUser = (userData) => {
    if (userData) {
      user.value = userData;
      isAuthenticated.value = true;
    } else {
      user.value = null;
      isAuthenticated.value = false;
    }
  }

  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { success: true }
    } catch (error) {
      return { success: false, error: mapFirebaseError(error.code) }
    }
  }

  const register = async (userData) => {
    const { email, password, name } = userData
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const authUser = userCredential.user
      await setDoc(doc(db, 'users', authUser.uid), {
        name: name,
        email: email,
        learningProgress: {},
        examHistory: []
      })
      return { success: true }
    } catch (error) {
      return { success: false, error: mapFirebaseError(error.code) }
    }
  }
  
  // --- FUNCIÓN loginWithGoogle CORREGIDA ---
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider()

    try {
      // 1. Inicia el popup de Google
      const result = await signInWithPopup(auth, provider)
      const authUser = result.user

      // 2. Revisa si el usuario ya existe en Firestore
      const docRef = doc(db, 'users', authUser.uid)
      const docSnap = await getDoc(docRef)

      if (!docSnap.exists()) {
        // 3. Si es nuevo, crea su documento
        console.log("Usuario de Google nuevo, creando perfil en Firestore...");
        await setDoc(docRef, {
          name: authUser.displayName,
          email: authUser.email,
          learningProgress: {},
          examHistory: []
        })
      }
      
      return { success: true }
      
    } catch (error) {
      return { success: false, error: mapFirebaseError(error.code) }
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
    }
  }

  const mapFirebaseError = (code) => {
    switch(code) {
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Correo o contraseña incorrectos.'
      case 'auth/email-already-in-use':
        return 'El correo electrónico ya está registrado.'
      case 'auth/weak-password':
        return 'La contraseña es muy débil (mínimo 6 caracteres).'
      case 'auth/popup-closed-by-user':
        return 'Has cancelado el inicio de sesión con Google.'
      default:
        return 'Ocurrió un error. Inténtalo de nuevo.'
    }
  }

  return { 
    user, 
    isAuthenticated,
    setUser,
    login, 
    register, 
    logout,
    loginWithGoogle
  }
})