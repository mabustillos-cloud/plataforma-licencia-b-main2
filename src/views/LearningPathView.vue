<script setup>
import { useLearningStore } from '../store/learning'
import { useRouter } from 'vue-router'
import { onMounted, computed } from 'vue'

const learningStore = useLearningStore()
const router = useRouter()




const openTree = (tree) => {
  router.push(`/tree/${tree.id}`)
}

const startTreeExam = (treeId) => {
  router.push(`/exam-simulator?tree=${treeId}`)
}

// Agrupar árboles por fase
const phase1Trees = computed(() => learningStore.trees.filter(tree => tree.phase === 1))
const phase2Trees = computed(() => learningStore.trees.filter(tree => tree.phase === 2))
const phase3Trees = computed(() => learningStore.trees.filter(tree => tree.phase === 3))

// Calcular progreso general
const overallProgress = computed(() => {
  const totalProgress = learningStore.trees.reduce((sum, tree) => sum + tree.progress, 0)
  return learningStore.trees.length > 0 ? Math.round(totalProgress / learningStore.trees.length) : 0
})

// Verificar si hay árboles en cada fase
const hasPhase1Trees = computed(() => phase1Trees.value.length > 0)
const hasPhase2Trees = computed(() => phase2Trees.value.length > 0)
const hasPhase3Trees = computed(() => phase3Trees.value.length > 0)
</script>

<template>
  <div class="learning-path">
    <div class="header-section">
      <h1>Ruta de Aprendizaje</h1>
      <p>Domina los 9 árboles de conocimiento para tu licencia Clase B</p>
      
      <div class="overall-progress">
        <div class="progress-info">
          <span>Progreso General</span>
          <span>{{ overallProgress }}%</span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: overallProgress + '%' }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Fase 1 -->
    <section class="phase" v-if="hasPhase1Trees">
      <div class="phase-header">
        <div class="phase-icon">🏁</div>
        <div>
          <h2>Fase 1: La Base de un Conductor Responsable</h2>
          <p>Fundamentos esenciales para una conducción segura y responsable</p>
        </div>
      </div>
      <div class="trees-grid">
        <div 
          v-for="tree in phase1Trees" 
          :key="tree.id" 
          class="tree-card"
        >
          <div class="tree-header">
            <div class="tree-icon">{{ tree.icon }}</div>
            <h3>{{ tree.title }}</h3>
          </div>
          <p class="tree-description">{{ tree.description }}</p>
          
          <div class="lessons-info">
            <span>{{ tree.lessons.length }} lecciones</span>
            <span>{{ Math.round(tree.progress) }}% completado</span>
          </div>
          
          <div class="progress">
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: tree.progress + '%' }"
              ></div>
            </div>
          </div>
          
          <div class="card-actions">
            <button @click="openTree(tree)" class="study-btn">
              Estudiar
            </button>
            <button @click="startTreeExam(tree.id)" class="exam-btn">
              Evaluar
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Fase 2 -->
    <section class="phase" v-if="hasPhase2Trees">
      <div class="phase-header">
        <div class="phase-icon">🚦</div>
        <div>
          <h2>Fase 2: El Conductor y las Reglas</h2>
          <p>Normativas y regulaciones esenciales para la convivencia vial</p>
        </div>
      </div>
      <div class="trees-grid">
        <div 
          v-for="tree in phase2Trees" 
          :key="tree.id" 
          class="tree-card"
        >
          <div class="tree-header">
            <div class="tree-icon">{{ tree.icon }}</div>
            <h3>{{ tree.title }}</h3>
          </div>
          <p class="tree-description">{{ tree.description }}</p>
          
          <div class="lessons-info">
            <span>{{ tree.lessons.length }} lecciones</span>
            <span>{{ Math.round(tree.progress) }}% completado</span>
          </div>
          
          <div class="progress">
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: tree.progress + '%' }"
              ></div>
            </div>
          </div>
          
          <div class="card-actions">
            <button @click="openTree(tree)" class="study-btn">
              Estudiar
            </button>
            <button @click="startTreeExam(tree.id)" class="exam-btn">
              Evaluar
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Fase 3 -->
    <section class="phase" v-if="hasPhase3Trees">
      <div class="phase-header">
        <div class="phase-icon">🚗</div>
        <div>
          <h2>Fase 3: Del Conocimiento a la Práctica</h2>
          <p>Aplicación práctica de los conocimientos en situaciones reales</p>
        </div>
      </div>
      <div class="trees-grid">
        <div 
          v-for="tree in phase3Trees" 
          :key="tree.id" 
          class="tree-card"
        >
          <div class="tree-header">
            <div class="tree-icon">{{ tree.icon }}</div>
            <h3>{{ tree.title }}</h3>
          </div>
          <p class="tree-description">{{ tree.description }}</p>
          
          <div class="lessons-info">
            <span>{{ tree.lessons.length }} lecciones</span>
            <span>{{ Math.round(tree.progress) }}% completado</span>
          </div>
          
          <div class="progress">
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: tree.progress + '%' }"
              ></div>
            </div>
          </div>
          
          <div class="card-actions">
            <button @click="openTree(tree)" class="study-btn">
              Estudiar
            </button>
            <button @click="startTreeExam(tree.id)" class="exam-btn">
              Evaluar
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to Action -->
    <div class="cta-section" v-if="learningStore.trees.length > 0">
      <h2>¿Listo para poner a prueba tus conocimientos?</h2>
      <p>Realiza un examen completo con preguntas de todos los árboles de conocimiento</p>
      <button @click="router.push('/exam-simulator')" class="cta-button">
        Examen Completo
      </button>
    </div>

    <!-- Mensaje si no hay árboles -->
    <div class="empty-state" v-else>
      <div class="empty-icon">🌳</div>
      <h2>No hay árboles de conocimiento disponibles</h2>
      <p>Los árboles de conocimiento aún no han sido cargados.</p>
    </div>
  </div>
</template>

<style scoped>
.learning-path {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 80vh;
}

.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.header-section h1 {
  color: #1e88e5;
  margin-bottom: 0.5rem;
  font-size: 2.5rem;
}

.header-section p {
  color: #666;
  font-size: 1.2rem;
  margin-bottom: 2rem;
}

.overall-progress {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  max-width: 500px;
  margin: 0 auto;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.progress-bar {
  width: 100%;
  height: 12px;
  background: #e0e0e0;
  border-radius: 6px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4caf50, #8bc34a);
  border-radius: 6px;
  transition: width 0.5s;
}

.phase {
  margin-bottom: 4rem;
}

.phase-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e3f2fd;
}

.phase-icon {
  font-size: 2.5rem;
}

.phase-header h2 {
  color: #1e88e5;
  margin-bottom: 0.25rem;
}

.phase-header p {
  color: #666;
  margin: 0;
}

.trees-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.tree-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  transition: transform 0.3s, box-shadow 0.3s;
  display: flex;
  flex-direction: column;
}

.tree-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}

.tree-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.tree-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e3f2fd;
  border-radius: 10px;
}

.tree-header h3 {
  color: #333;
  margin: 0;
  flex: 1;
}

.tree-description {
  color: #666;
  margin-bottom: 1.5rem;
  line-height: 1.5;
  flex: 1;
}

.lessons-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
  color: #666;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.study-btn, .exam-btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  flex: 1;
  transition: background 0.3s;
}

.study-btn {
  background: #1e88e5;
  color: white;
}

.study-btn:hover {
  background: #1565c0;
}

.exam-btn {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.exam-btn:hover {
  background: #e0e0e0;
}

.cta-section {
  background: linear-gradient(135deg, #1e88e5 0%, #1565c0 100%);
  color: white;
  padding: 3rem 2rem;
  border-radius: 12px;
  text-align: center;
  margin-top: 2rem;
}

.cta-section h2 {
  margin-bottom: 1rem;
}

.cta-section p {
  margin-bottom: 2rem;
  opacity: 0.9;
}

.cta-button {
  padding: 1rem 2.5rem;
  background: white;
  color: #1e88e5;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #666;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h2 {
  margin-bottom: 1rem;
  color: #333;
}

@media (max-width: 768px) {
  .trees-grid {
    grid-template-columns: 1fr;
  }
  
  .phase-header {
    flex-direction: column;
    text-align: center;
  }
  
  .card-actions {
    flex-direction: column;
  }
  
  .header-section h1 {
    font-size: 2rem;
  }
  
  .tree-header {
    flex-direction: column;
    text-align: center;
  }
  
  .tree-icon {
    margin-bottom: 0.5rem;
  }
}
</style>