// store/learning.js (Corregido con la ruta correcta)

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
// 1. IMPORTAMOS LAS HERRAMIENTAS DE FIREBASE
import { getFirestore, doc, updateDoc } from 'firebase/firestore'
import { useAuthStore } from './auth' // Para saber qué usuario está activo

// --- LÍNEA 8 (AHORA 11) CORREGIDA ---
// La ruta ahora incluye ../assets/data/
import { treesData } from '../assets/data/trees.js' 
// ------------------------------------

export const useLearningStore = defineStore('learning', () => {
  // --- ESTADO ---
  // Usamos JSON.parse(JSON.stringify(treesData))
  const trees = ref(JSON.parse(JSON.stringify(treesData)))

  // --- ACCIONES ---

  /**
   * Carga el progreso del usuario desde Firebase.
   * Esta función será llamada por main.js cuando el usuario inicie sesión.
   * @param {Object} progressData - El objeto { "tree-1": [1, 2], "tree-2": [5] } de Firebase.
   */
  const loadUserProgress = (progressData) => {
    // Si el usuario es nuevo y no tiene progreso, resetea todo a "no completado"
    if (!progressData) {
      clearUserProgress(); // Llama a la función de limpieza
      return;
    }
    
    // Si tiene progreso, aplícalo al estado local
    trees.value.forEach(tree => {
      const completedIds = progressData[`tree-${tree.id}`] || []
      tree.lessons.forEach(lesson => {
        lesson.completed = completedIds.includes(lesson.id)
      })
    })
  }
  
  /**
   * Limpia el progreso local (se usa al cerrar sesión).
   */
  const clearUserProgress = () => {
    // Resetea el estado de 'trees' a su valor original (todo incompleto)
    trees.value = JSON.parse(JSON.stringify(treesData))
  }

  /**
   * Marca una lección como completada y guarda en Firebase.
   */
  const completeLesson = async (treeId, lessonId) => {
    const tree = trees.value.find(t => t.id === treeId)
    if (!tree) return;

    const lesson = tree.lessons.find(l => l.id === lessonId)
    if (!lesson) return;
    
    // Si la lección ya estaba completada, no hacemos nada
    if (lesson.completed) return; 

    // 1. Actualiza el estado local (para que la UI reaccione al instante)
    lesson.completed = true
    
    // 2. Llama a la función para guardar en la base de datos
    await saveProgressToFirebase()
  }

  /**
   * Función interna para guardar todo el progreso en Firebase.
   */
  const saveProgressToFirebase = async () => {
    const authStore = useAuthStore()
    const uid = authStore.user?.uid
    
    // Seguridad: No intentes guardar si no hay un usuario logueado
    if (!uid) {
      console.error("No se puede guardar progreso: usuario no logueado.");
      return;
    }

    // 1. Prepara el objeto de progreso que se guardará en Firestore
    // (Ej: { "tree-1": [1, 2, 5], "tree-2": [1] })
    const learningProgress = {}
    trees.value.forEach(tree => {
      const completedIds = tree.lessons
        .filter(l => l.completed)
        .map(l => l.id)
      
      if (completedIds.length > 0) {
        learningProgress[`tree-${tree.id}`] = completedIds
      }
    })
    
    // 2. Envía la actualización a Firestore
    try {
      const db = getFirestore()
      const userDocRef = doc(db, 'users', uid)
      
      await updateDoc(userDocRef, {
        learningProgress: learningProgress
      })
      console.log("Progreso de aprendizaje guardado en Firebase.");
      
    } catch (error) {
      console.error("Error al guardar el progreso de aprendizaje:", error)
    }
  }

  // --- COMPUTED ---
  const treesWithProgress = computed(() => {
    return trees.value.map(tree => {
      const completed = tree.lessons.filter(l => l.completed).length
      const total = tree.lessons.length
      const progress = total > 0 ? (completed / total) * 100 : 0
      return {
        ...tree,
        progress,
        completed: progress === 100
      }
    })
  })

  // --- RETURN ---
  return { 
    trees: treesWithProgress, 
    completeLesson, 
    loadUserProgress,
    clearUserProgress
  }
})