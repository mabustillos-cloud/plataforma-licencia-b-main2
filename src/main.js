// main.js (Versión Simple)

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

import { auth, db } from './firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'

import { useAuthStore } from './store/auth'
import { useLearningStore } from './store/learning'
import { useExamStore } from './store/exam'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

const authStore = useAuthStore()
const learningStore = useLearningStore()
const examStore = useExamStore()

onAuthStateChanged(auth, async (authUser) => {
  if (authUser) {
    const userDocRef = doc(db, 'users', authUser.uid)
    const userDocSnap = await getDoc(userDocRef)
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data()
      authStore.setUser({ uid: authUser.uid, email: authUser.email, name: userData.name })
      learningStore.loadUserProgress(userData.learningProgress)
      examStore.loadUserExams(userData.examHistory)
    } else {
      // Lógica para usuario nuevo...
    }
  } else {
    authStore.setUser(null)
    learningStore.clearUserProgress()
    examStore.clearUserExams()
  }
})

app.mount('#app')