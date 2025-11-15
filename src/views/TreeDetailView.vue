<script setup>
import { useRoute } from 'vue-router'
import { useLearningStore } from '../store/learning'
import { computed, onMounted, ref } from 'vue'
// IMPORTAMOS FIREBASE (esta vez para leer datos)
import { getFirestore, doc, getDoc } from 'firebase/firestore'

const route = useRoute()
const learningStore = useLearningStore()
const treeId = parseInt(route.params.id)

const activeLesson = ref(null)
const lessonHtmlContent = ref(null) // Aquí se guardará el HTML de Firestore
const isLoadingLesson = ref(false) // Para mostrar "Cargando..."

const tree = computed(() => {
  // Asumo que tu store ya tiene los árboles cargados
  return learningStore.trees.find(t => t.id === treeId)
})

onMounted(() => {
  // Si tu store no carga los árboles automáticamente,
  // deberías tener una acción para cargarlos aquí.
  // ej: learningStore.fetchTrees()
})

const completeLesson = (lessonId) => {
  learningStore.completeLesson(treeId, lessonId)
  closeLesson()
}

// ESTA ES LA FUNCIÓN QUE LEE DESDE FIREBASE
const fetchLessonContent = async (lessonId) => {
  isLoadingLesson.value = true
  lessonHtmlContent.value = null
  
  try {
    const db = getFirestore()
    const docRef = doc(db, 'lessonContent', lessonId.toString())
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      lessonHtmlContent.value = docSnap.data().htmlContent
    } else {
      console.error("No se encontró el contenido de la lección:", lessonId)
      lessonHtmlContent.value = "<div class='lesson-content-wrapper'><p>Error: No se pudo cargar el contenido de esta lección.</p></div>"
    }
  } catch (error) {
    console.error("Error al cargar la lección:", error)
    lessonHtmlContent.value = "<div class='lesson-content-wrapper'><p>Error: No se pudo cargar el contenido de esta lección.</p></div>"
  } finally {
    isLoadingLesson.value = false
  }
}

// MODIFICAMOS ESTA FUNCIÓN
const setActiveLesson = (lesson) => {
  activeLesson.value = lesson
  fetchLessonContent(lesson.id) // ¡Llamamos a la función de Firebase!
}

// MODIFICAMOS ESTA FUNCIÓN
const closeLesson = () => {
  activeLesson.value = null
  lessonHtmlContent.value = null // Limpiamos el HTML
}
</script>

<template>
  <div class="tree-detail" v-if="tree">
    <div v-if="activeLesson" class="lesson-modal">
      <div class="modal-content">
        <button class="close-btn" @click="closeLesson">×</button>
        <h2>{{ activeLesson.title }}</h2>
        <div class="lesson-duration">{{ activeLesson.duration }}</div>
        
        <div class="lesson-content">
          <div v-if="isLoadingLesson" class="loading-content">
            <p>Cargando lección...</p>
            </div>
          <div v-else-if="lessonHtmlContent" v-html="lessonHtmlContent"></div>
          <div v-else>
            <p>Error al cargar el contenido.</p>
          </div>
        </div>
        <button 
          @click="completeLesson(activeLesson.id)" 
          class="complete-lesson-btn"
          :class="{ completed: activeLesson.completed }"
        >
          {{ activeLesson.completed ? 'Lección Completada ✓' : 'Marcar como Completada' }}
        </button>
      </div>
    </div>

    <div class="tree-header">
      <h1>{{ tree.icon }} {{ tree.title }}</h1>
      <p>{{ tree.description }}</p>
      <div class="progress">
        <span>Progreso: {{ Math.round(tree.progress) }}%</span>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: tree.progress + '%' }"
          ></div>
        </div>
      </div>
    </div>

    <div class="lessons-list">
      <div 
        v-for="lesson in tree.lessons" 
        :key="lesson.id" 
        :class="['lesson-card', { completed: lesson.completed }]"
      >
        <div class-="lesson-info">
          <div class="lesson-status">
            <span v-if="lesson.completed" class="completed-badge">✓ Completada</span>
            <span class="lesson-duration">{{ lesson.duration }}</span>
          </div>
          <h3>{{ lesson.title }}</h3>
          <p>Haz clic para estudiar esta lección</p>
        </div>
        <button 
          @click="setActiveLesson(lesson)"
          :class="['study-btn', { completed: lesson.completed }]"
        >
          {{ lesson.completed ? 'Revisar' : 'Estudiar' }}
        </button>
      </div>
    </div>
  </div>
  <div v-else class="not-found">
    <h2>Árbol no encontrado</h2>
    <p>Es posible que el curso no exista o esté cargando.</p>
  </div>
</template>

<style scoped>
/* Tus estilos existentes aquí */
.tree-detail {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  min-height: 100vh;
}
.tree-header {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
  text-align: center;
}
.tree-header h1 {
  color: #1e88e5;
  margin-bottom: 0.5rem;
}
.progress { margin-top: 1rem; }
.progress-bar {
  width: 100%;
  height: 10px;
  background: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
  margin-top: 0.5rem;
}
.progress-fill {
  height: 100%;
  background: #4caf50;
  border-radius: 5px;
  transition: width 0.3s;
}
.lessons-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.lesson-card {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: transform 0.2s, box-shadow 0.2s;
}
.lesson-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
.lesson-card.completed { border-left: 4px solid #4caf50; }
.lesson-info { flex: 1; }
.lesson-status {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}
.completed-badge {
  color: #4caf50;
  font-weight: 500;
}
.lesson-duration {
  color: #666;
  font-size: 0.9rem;
}
.lesson-info h3 {
  color: #333;
  margin-bottom: 0.5rem;
}
.lesson-info p {
  color: #666;
  margin: 0;
}
.study-btn {
  padding: 0.75rem 1.5rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.3s;
}
.study-btn:hover { background: #1565c0; }
.study-btn.completed { background: #4caf50; }

/* Modal de lección */
.lesson-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
  padding: 1rem;
}
.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  width: 90%;
}
.close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #f5f5f5;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-content h2 {
  color: #1e88e5;
  margin-bottom: 0.5rem;
  padding-right: 2rem;
}
.lesson-content {
  margin: 1.5rem 0;
  line-height: 1.6;
}
.loading-content {
  text-align: center;
  padding: 2rem;
  color: #666;
}
.complete-lesson-btn {
  padding: 1rem 2rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  width: 100%;
  transition: background 0.3s;
  margin-top: 1.5rem;
}
.complete-lesson-btn:hover { background: #1565c0; }
.complete-lesson-btn.completed { background: #4caf50; }
.not-found {
  text-align: center;
  padding: 2rem;
}
</style>

<style>
.lesson-content-wrapper h3 {
  color: #1e88e5;
  margin-bottom: 1rem;
  border-bottom: 2px solid #e3f2fd;
  padding-bottom: 0.5rem;
}
.lesson-content-wrapper h4 {
  margin-top: 0;
}
.lesson-content-wrapper .statistics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 1rem;
  margin: 1rem 0;
}
.lesson-content-wrapper .stat-item {
  text-align: center;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.lesson-content-wrapper .stat-number {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: #1e88e5;
}
.lesson-content-wrapper .stat-label {
  font-size: 0.9rem;
  color: #666;
}
.lesson-content-wrapper ul {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
}
.lesson-content-wrapper li {
  margin-bottom: 0.5rem;
}
.lesson-content-wrapper strong {
  color: #1e88e5;
  font-weight: 600;
}
.lesson-content-wrapper .key-takeaway {
  background: #e8f5e9;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 2rem;
  border-left: 4px solid #4caf50;
}
.lesson-content-wrapper .content-section {
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #1e88e5;
}
</style>