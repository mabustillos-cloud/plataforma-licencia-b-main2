<script setup>
import { useLearningStore } from '../store/learning'
import { useAuthStore } from '../store/auth'
import { useExamStore } from '../store/exam'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const learningStore = useLearningStore()
const authStore = useAuthStore()
const examStore = useExamStore()
const router = useRouter()

// Estadísticas de progreso general
const stats = computed(() => {
  const totalLessons = learningStore.trees.reduce((total, tree) => total + tree.lessons.length, 0)
  const completedLessons = learningStore.trees.reduce((total, tree) => {
    return total + tree.lessons.filter(lesson => lesson.completed).length
  }, 0)

  const totalTrees = learningStore.trees.length
  const completedTrees = learningStore.trees.filter(tree => tree.completed).length

  return {
    totalLessons,
    completedLessons,
    completionPercentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    totalTrees,
    completedTrees
  }
})

// Árboles recomendados (menor progreso)
const recommendedTrees = computed(() => {
  return [...learningStore.trees]
    .filter(tree => tree.progress < 100)
    .sort((a, b) => a.progress - b.progress)
    .slice(0, 3)
})

// Análisis de desempeño en exámenes
const examPerformance = computed(() => {
  const { strengths, weaknesses, totalExams, averageScore } = examStore.examStats
  const recentExams = examStore.examHistory.slice(0, 5)

  return {
    strengths,
    weaknesses,
    recentExams,
    totalExams,
    overallAverage: averageScore
  }
})

// Mejores y peores materias (directo desde examStats)
const bestSubject = computed(() => {
  const strengths = examPerformance.value.strengths
  return strengths.length > 0
    ? strengths.sort((a, b) => b.averageScore - a.averageScore)[0]
    : null
})

const needsImprovement = computed(() => {
  const weaknesses = examPerformance.value.weaknesses
  return weaknesses.length > 0
    ? weaknesses.sort((a, b) => a.averageScore - b.averageScore)[0]
    : null
})

// Navegación
const goToTree = (treeId) => router.push(`/tree/${treeId}`)

const goToExam = (treeId) => {
  examStore.configureExam(treeId, 5, 300)
  router.push('/exam-simulator')
}

// Utilidades
const getPerformanceColor = (percentage) => {
  if (percentage >= 80) return '#4caf50'
  if (percentage >= 60) return '#ff9800'
  return '#f44336'
}

const getPerformanceText = (percentage) => {
  if (percentage >= 80) return 'Excelente'
  if (percentage >= 60) return 'Bueno'
  return 'Necesita mejorar'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}
</script>

<template>
  <div class="dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <h1>¡Bienvenido, {{ authStore.user?.name }}!</h1>
        <p>Tu progreso en la preparación para la licencia Clase B</p>
      </div>
      <div class="header-actions">
        <button @click="router.push('/exam-simulator')" class="primary-btn">
          Tomar Examen
        </button>
      </div>
    </div>

    <!-- Grid Principal -->
    <div class="dashboard-grid">
      <!-- Columna Izquierda -->
      <div class="left-column">
        <!-- Progreso General -->
        <div class="progress-card">
          <div class="card-header">
            <h2>Tu Progreso General</h2>
          </div>
          <div class="progress-content">
            <div class="progress-circle" :style="{ '--progress-value': stats.completionPercentage + '%' }">
              <div class="circle-progress"></div>
              <div class="circle-background"></div>
              <div class="progress-text">
                <span class="percentage">{{ stats.completionPercentage }}%</span>
                <span class="label">Completado</span>
              </div>
            </div>
            <div class="progress-stats">
              <div class="stat-item">
                <span class="stat-number">{{ stats.completedLessons }}/{{ stats.totalLessons }}</span>
                <span class="stat-label">Lecciones</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ stats.completedTrees }}/{{ stats.totalTrees }}</span>
                <span class="stat-label">Árboles</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ examStore.examStats.totalExams }}</span>
                <span class="stat-label">Exámenes</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Exámenes Recientes -->
        <div v-if="examPerformance.recentExams.length > 0" class="recent-exams-card">
          <div class="card-header">
            <h2>Exámenes Recientes</h2>
          </div>
          <div class="exams-list">
            <div v-for="exam in examPerformance.recentExams" :key="exam.id" class="exam-item">
              <div class="exam-info">
                <span class="exam-subject">{{ exam.treeName || 'Examen General' }}</span>
                <span class="exam-date">{{ formatDate(exam.date) }}</span>
              </div>
              <div class="exam-result">
                <span class="exam-score">{{ exam.score }}/{{ exam.totalQuestions }}</span>
                <span class="exam-percentage" :style="{ color: getPerformanceColor(exam.percentage) }">
                  {{ exam.percentage }}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sin Exámenes -->
        <div v-else class="no-exams-card">
          <div class="no-exams-content">
            <span class="no-exams-icon"></span>
            <h3>Comienza a realizar exámenes</h3>
            <p>Realiza tu primer examen para ver tu progreso y áreas de mejora</p>
            <button @click="router.push('/exam-simulator')" class="primary-btn">
              Ir al Simulador
            </button>
          </div>
        </div>
      </div>

      <!-- Columna Derecha -->
      <div class="right-column">
        <!-- Análisis de Desempeño -->
        <div v-if="examStore.examStats.totalExams > 0" class="performance-card">
          <div class="card-header">
            <h2>Análisis de Desempeño</h2>
          </div>
          <div class="performance-content">
            <div v-if="examPerformance.strengths.length > 0" class="strengths-section">
              <div class="section-header">
                <span class="section-icon"></span>
                <h3>Tus Fortalezas</h3>
              </div>
              <div class="strengths-list">
                <div v-for="s in examPerformance.strengths" :key="s.subject" class="strength-item">
                  <div class="subject-info">
                    <span class="subject-name">{{ s.subject }}</span>
                    <span class="performance-badge" :style="{ background: getPerformanceColor(s.averageScore) }">
                      {{ s.averageScore }}%
                    </span>
                  </div>
                  <div class="progress-mini">
                    <div class="progress-bar">
                      <div class="progress-fill" :style="{ width: s.averageScore + '%', background: getPerformanceColor(s.averageScore) }"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="examPerformance.weaknesses.length > 0" class="weaknesses-section">
              <div class="section-header">
                <span class="section-icon"></span>
                <h3>Áreas a Mejorar</h3>
              </div>
              <div class="weaknesses-list">
                <div v-for="w in examPerformance.weaknesses" :key="w.subject" class="weakness-item">
                  <div class="subject-info">
                    <span class="subject-name">{{ w.subject }}</span>
                    <span class="performance-badge" style="background: #ff9800;">
                      {{ w.averageScore }}%
                    </span>
                  </div>
                  <div class="progress-mini">
                    <div class="progress-bar">
                      <div class="progress-fill" :style="{ width: w.averageScore + '%', background: '#ff9800' }"></div>
                    </div>
                  </div>
                  <button @click="goToExam(w.treeId)" class="practice-btn">Practicar</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Preguntas Clave -->
        <div v-if="examStore.questionPerformance.all.length > 0" class="question-performance-card">
          <div class="card-header">
            <h2>Tus Preguntas Clave (Histórico)</h2>
          </div>
          <div class="question-performance-content">
            <div v-if="examStore.questionPerformance.worst.length > 0" class="review-section worst">
              <h4>A Reforzar (Tus fallos + comunes)</h4>
              <ul>
                <li v-for="q in examStore.questionPerformance.worst" :key="q.id" class="question-item">
                  <p class="question-text">{{ q.text }}</p>
                  <div class="question-stats">
                    <span class="stat-accuracy" :style="{ color: getPerformanceColor(q.accuracy) }">
                      {{ q.accuracy }}% aciertos
                    </span>
                    <span class="stat-attempts">
                      (Fallaste {{ q.incorrect }} de {{ q.attempts }} intentos)
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            <div v-if="examStore.questionPerformance.best.length > 0" class="review-section best">
              <h4>Dominadas (Tus aciertos + comunes)</h4>
              <ul>
                <li v-for="q in examStore.questionPerformance.best" :key="q.id" class="question-item">
                  <p class="question-text">{{ q.text }}</p>
                  <div class="question-stats">
                    <span class="stat-accuracy" style="color: #4caf50;">100% aciertos</span>
                    <span class="stat-attempts">({{ q.attempts }} aciertos)</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Recomendaciones -->
        <div v-if="recommendedTrees.length > 0" class="recommendations-card">
          <div class="card-header">
            <h2>Recomendado para ti</h2>
          </div>
          <div class="recommendations-list">
            <div v-for="tree in recommendedTrees" :key="tree.id" class="recommendation-item">
              <div class="tree-info">
                <span class="tree-icon"></span>
                <div class="tree-details">
                  <h4>{{ tree.name }}</h4>
                  <p>{{ tree.description }}</p>
                </div>
              </div>
              <div class="tree-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: tree.progress + '%', background: getPerformanceColor(tree.progress) }"></div>
                </div>
                <span class="progress-text">{{ tree.progress }}% completado</span>
              </div>
              <div class="tree-actions">
                <button @click="goToTree(tree.id)" class="study-btn">Estudiar</button>
                <button @click="goToExam(tree.id)" class="exam-btn">Examen</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones Rápidas -->
        <div class="quick-actions-card">
          <div class="card-header">
            <h2>Acciones Rápidas</h2>
          </div>
          <div class="actions-grid">
            <button @click="router.push('/exam-simulator')" class="action-btn highlight">
              <span class="action-icon"></span>
              <span class="action-text">Simulador de Examen</span>
            </button>
            <button @click="router.push('/trees')" class="action-btn">
              <span class="action-icon"></span>
              <span class="action-text">Explorar Árboles</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Banner de Completado -->
    <div v-if="stats.completionPercentage === 100" class="completion-banner">
      <div class="banner-content">
        <span class="celebration"></span>
        <div class="banner-text">
          <h3>¡Felicidades! Has completado todo el contenido</h3>
          <p>Estás listo para el examen final. ¡Demuestra lo que sabes!</p>
        </div>
        <button @click="router.push('/exam-simulator?mode=final')" class="final-exam-btn">
          Examen Final
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* === Layout === */
.dashboard {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
}

.header-content h1 {
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.header-content p {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
}

.primary-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.primary-btn:hover {
  background: white;
  color: #667eea;
  transform: translateY(-2px);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

/* === Tarjetas Comunes === */
.progress-card,
.recent-exams-card,
.no-exams-card,
.performance-card,
.recommendations-card,
.quick-actions-card,
.question-performance-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  margin-bottom: 2rem;
  border: 1px solid #f0f0f0;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.progress-card:hover,
.recent-exams-card:hover,
.no-exams-card:hover,
.performance-card:hover,
.recommendations-card:hover,
.quick-actions-card:hover,
.question-performance-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
}

.card-header {
  padding: 1.5rem 1.5rem 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 1rem;
}

.card-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.4rem;
  font-weight: 600;
}

/* === Progreso === */
.progress-content {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.progress-circle {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.circle-progress {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(#4caf50 var(--progress-value, 0%), transparent var(--progress-value, 0%));
}

.circle-background {
  position: absolute;
  width: 100px;
  height: 100px;
  background: white;
  border-radius: 50%;
  z-index: 1;
}

.progress-text {
  z-index: 2;
  text-align: center;
}

.percentage {
  display: block;
  font-size: 1.8rem;
  font-weight: 700;
  color: #2c3e50;
}

.label {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.progress-stats {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem;
  background: #f8f9fa;
  border-radius: 10px;
}

.stat-number {
  font-size: 1.3rem;
  font-weight: 700;
  color: #2c3e50;
}

.stat-label {
  color: #7f8c8d;
  font-weight: 500;
}

/* === Exámenes Recientes === */
.exams-list { padding: 0 1.5rem 1.5rem; }
.exam-item {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 0.75rem;
  transition: background 0.3s ease;
}
.exam-item:hover { background: #e9ecef; }
.exam-item:last-child { margin-bottom: 0; }
.exam-info { display: flex; flex-direction: column; }
.exam-subject { font-weight: 600; color: #2c3e50; margin-bottom: 0.25rem; }
.exam-date { font-size: 0.85rem; color: #7f8c8d; }
.exam-result { display: flex; flex-direction: column; align-items: flex-end; }
.exam-score { font-weight: 700; color: #2c3e50; margin-bottom: 0.25rem; }
.exam-percentage { font-weight: 600; font-size: 0.9rem; }

/* === Sin Exámenes === */
.no-exams-card { padding: 3rem 2rem; text-align: center; }
.no-exams-icon { font-size: 4rem; display: block; margin-bottom: 1rem; }
.no-exams-content h3 { color: #2c3e50; margin-bottom: 0.5rem; }
.no-exams-content p { color: #7f8c8d; margin-bottom: 1.5rem; }

/* === Desempeño === */
.performance-content { padding: 1.5rem; }
.strengths-section, .weaknesses-section { margin-bottom: 1.5rem; }
.section-header { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
.section-header h3 { margin: 0; color: #2c3e50; font-size: 1.1rem; }
.section-icon { font-size: 1.3rem; }
.strength-item, .weakness-item {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 10px;
  border-left: 4px solid;
  margin-bottom: 0.75rem;
}
.strength-item { border-left-color: #4caf50; }
.weakness-item { border-left-color: #ff9800; }
.subject-info { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
.subject-name { font-weight: 600; color: #2c3e50; }
.performance-badge {
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}
.progress-mini { margin-bottom: 0.5rem; }
.progress-bar {
  width: 100%;
  height: 6px;
  background: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
}
.progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }
.practice-btn {
  background: #ff9800;
  color: white;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
}
.practice-btn:hover { background: #f57c00; }

/* === Preguntas Clave === */
.question-performance-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}
.review-section h4 {
  font-size: 1.1rem;
  color: #2c3e50;
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.review-section.worst h4 { border-color: #f44336; }
.review-section.best h4 { border-color: #4caf50; }
.review-section ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1.5rem; }
.question-item {
  background: #f8f9fa;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #ddd;
}
.review-section.worst .question-item { border-left-color: #f44336; }
.review-section.best .question-item { border-left-color: #4caf50; }
.question-text {
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin: 0 0 0.75rem;
}
.question-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}
.stat-accuracy { font-weight: 700; }
.stat-attempts { color: #7f8c8d; font-style: italic; }

/* === Recomendaciones === */
.recommendations-list { padding: 0 1.5rem 1.5rem; }
.recommendation-item {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1rem;
  border-left: 4px solid #667eea;
}
.recommendation-item:last-child { margin-bottom: 0; }
.tree-info { display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 1rem; }
.tree-icon { font-size: 2rem; flex-shrink: 0; }
.tree-details h4 { margin: 0 0 0.5rem; color: #2c3e50; font-size: 1.1rem; }
.tree-details p { margin: 0; color: #7f8c8d; font-size: 0.9rem; line-height: 1.4; }
.tree-progress { margin-bottom: 1rem; }
.progress-text { display: block; text-align: center; font-size: 0.85rem; color: #7f8c8d; margin-top: 0.25rem; }
.tree-actions { display: flex; gap: 0.5rem; }
.study-btn, .exam-btn {
  flex: 1;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}
.study-btn { background: #667eea; color: white; }
.study-btn:hover { background: #5a6fd8; transform: translateY(-1px); }
.exam-btn { background: #4caf50; color: white; }
.exam-btn:hover { background: #43a047; transform: translateY(-1px); }

/* === Acciones Rápidas === */
.actions-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding: 0 1.5rem 1.5rem; }
.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.5rem 1rem;
  background: #f8f9fa;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}
.action-btn:hover {
  background: #667eea;
  border-color: #667eea;
  color: white;
  transform: translateY(-2px);
}
.action-btn.highlight {
  background: #4caf50;
  border-color: #4caf50;
  color: white;
}
.action-btn.highlight:hover { background: #43a047; }
.action-icon { font-size: 2rem; }
.action-text { font-weight: 600; font-size: 0.9rem; }

/* === Banner Completado === */
.completion-banner {
  background: linear-gradient(135deg, #4caf50, #8bc34a);
  color: white;
  padding: 2.5rem;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 8px 25px rgba(76, 175, 80, 0.3);
}
.banner-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 800px;
  margin: 0 auto;
}
.celebration { font-size: 4rem; }
.banner-text { flex: 1; margin: 0 2rem; text-align: left; }
.banner-text h3 { font-size: 1.8rem; margin-bottom: 0.5rem; }
.banner-text p { font-size: 1.1rem; opacity: 0.9; margin: 0; }
.final-exam-btn {
  background: white;
  color: #4caf50;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}
.final-exam-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.2);
}

/* === Responsive === */
@media (max-width: 1024px) {
  .dashboard-grid { grid-template-columns: 1fr; gap: 1.5rem; }
}

@media (max-width: 768px) {
  .dashboard { padding: 15px; }
  .dashboard-header { flex-direction: column; text-align: center; padding: 1.5rem; gap: 1rem; }
  .header-content h1 { font-size: 1.8rem; }
  .progress-content { flex-direction: column; text-align: center; gap: 1.5rem; }
  .banner-content { flex-direction: column; text-align: center; gap: 1.5rem; }
  .banner-text { text-align: center; margin: 0; }
  .actions-grid { grid-template-columns: 1fr; }
  .tree-info { flex-direction: column; text-align: center; }
  .tree-actions { flex-direction: column; }
}

@media (max-width: 480px) {
  .dashboard-header { padding: 1rem; }
  .header-content h1 { font-size: 1.5rem; }
  .card-header { padding: 1rem 1rem 0; }
  .card-header h2 { font-size: 1.2rem; }
  .progress-content, .performance-content, .exams-list, .recommendations-list { padding: 1rem; }
  .completion-banner { padding: 1.5rem; }
  .celebration { font-size: 3rem; }
  .banner-text h3 { font-size: 1.4rem; }
}
</style>