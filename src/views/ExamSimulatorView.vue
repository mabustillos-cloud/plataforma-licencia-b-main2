<script setup>
import { useExamStore } from '../store/exam'
import { useLearningStore } from '../store/learning'
import { onMounted, ref, computed, onActivated, onDeactivated, onUnmounted } from 'vue'

const examStore = useExamStore()
const learningStore = useLearningStore()

const isLoading = ref(false)
const error = ref(null)
const showReview = ref(false)

// Computed para el treeId seleccionado
const selectedTreeId = computed({
  get: () => examStore.examConfig.treeId,
  set: (value) => { examStore.examConfig.treeId = value }
})

const percentage = computed(() => {
  if (examStore.currentQuestions.length === 0) return 0
  return Math.round((examStore.score / examStore.currentQuestions.length) * 100)
})

// Mensajes motivacionales basados en el puntaje
const motivationalMessage = computed(() => {
  const scorePercentage = percentage.value
  
  if (scorePercentage === 100) {
    return {
      title: "🎉 ¡PERFECTO! 🎉",
      message: "¡Increíble! Obtuviste la máxima puntuación. Eres un verdadero experto en este tema.",
      subtitle: "Dominas completamente esta área.",
      emoji: "🏆"
    }
  } else if (scorePercentage >= 90) {
    return {
      title: "¡EXCELENTE!",
      message: "Tu desempeño es sobresaliente. Tienes un conocimiento excepcional sobre este tema.",
      subtitle: "Estás muy cerca de la perfección.",
      emoji: "⭐"
    }
  } else if (scorePercentage >= 80) {
    return {
      title: "¡MUY BIEN!",
      message: "Gran trabajo, demuestras un sólido dominio del contenido.",
      subtitle: "Tu dedicación está dando frutos excelentes.",
      emoji: "✨"
    }
  } else if (scorePercentage >= 70) {
    return {
      title: "¡BUEN TRABAJO!",
      message: "Has aprobado con un buen puntaje. Sigue así y pronto serás un experto.",
      subtitle: "Vas por muy buen camino.",
      emoji: "👍"
    }
  } else if (scorePercentage >= 60) {
    return {
      title: "¡APROBASTE!",
      message: "Felicidades, has superado el examen. Con un poco más de práctica mejorarás aún más.",
      subtitle: "El esfuerzo vale la pena, sigue adelante.",
      emoji: "✅"
    }
  } else if (scorePercentage >= 50) {
    return {
      title: "CASI LO LOGRASTE",
      message: "Estuviste cerca de aprobar. No te rindas, con un poco más de estudio lo conseguirás.",
      subtitle: "Revisa los temas y vuelve a intentarlo.",
      emoji: "📚"
    }
  } else if (scorePercentage >= 40) {
    return {
      title: "SIGUE PRACTICANDO",
      message: "Necesitas reforzar algunos conceptos. Dedica más tiempo al estudio y verás mejoras.",
      subtitle: "Cada intento te acerca más al éxito.",
      emoji: "💪"
    }
  } else {
    return {
      title: "NO TE RINDAS",
      message: "Todos empezamos desde cero. Sigue practicando y pronto verás progreso.",
      subtitle: "La constancia es la clave del aprendizaje.",
      emoji: "🌱"
    }
  }
})

// Lifecycle hooks
onMounted(() => {
  // Reanudar temporizador si hay un examen en curso
  if (examStore.examStarted && !examStore.examFinished) {
    console.log('Examen en curso detectado, reanudando...')
    examStore.resumeTimer()
  }
})

onActivated(() => {
  console.log('Componente de examen activado')
  if (examStore.examStarted && !examStore.examFinished) {
    examStore.resumeTimer()
  }
})

onDeactivated(() => {
  console.log('Componente de examen desactivado')
})

onUnmounted(() => {
  console.log('Componente de examen desmontado')
})

// Métodos
const startNewExam = async () => {
  isLoading.value = true
  error.value = null
  try {
    console.log('Iniciando nuevo examen desde selección...')
    examStore.configureExam(examStore.examConfig.treeId, 5, 300)
  } catch (err) {
    error.value = 'Error al configurar el examen. Intenta nuevamente.'
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

const beginExam = () => {
  console.log('Comenzando examen...')
  examStore.startExam()
}

const toggleReview = () => {
  showReview.value = !showReview.value
}

// Computed para obtener el nombre del árbol seleccionado
const selectedTreeName = computed(() => {
  const treeId = examStore.examConfig.treeId
  const tree = learningStore.trees.find(t => t.id === treeId)
  return tree ? `${tree.icon} ${tree.title}` : 'Área General'
})
</script>

<template>
  <div class="exam-simulator">
    <h1>Simulador de Examen</h1>

    <div v-if="examStore.examStarted && !examStore.examFinished" class="exam-in-progress-indicator">
      ⏱️ Examen en curso: {{ examStore.formattedTime }} restantes
    </div>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Pantalla de selección -->
    <div v-if="!examStore.examStarted && !examStore.showInstructions && !examStore.examFinished" class="exam-selection">
      <div class="selection-card">
        <h2>Selecciona un área para evaluar</h2>
        <select v-model="selectedTreeId" class="tree-select">
          <option 
            v-for="tree in learningStore.trees" 
            :key="tree.id" 
            :value="tree.id"
          >
            {{ tree.icon }} {{ tree.title }}
          </option>
        </select>
        <button @click="startNewExam" class="start-exam-btn" :disabled="isLoading">
          {{ isLoading ? 'Cargando...' : 'Iniciar Examen' }}
        </button>
      </div>
    </div>

    <!-- Pantalla de instrucciones -->
    <div v-if="examStore.showInstructions" class="instructions-screen">
      <div class="instructions-container">
        <div class="instructions-card">
          <h2>📋 Instrucciones del Examen</h2>
          
          <div class="exam-info">
            <div class="info-item">
              <span class="label">Área de evaluación:</span>
              <span class="value">{{ selectedTreeName }}</span>
            </div>
            <div class="info-item">
              <span class="label">Número de preguntas:</span>
              <span class="value">{{ examStore.examConfig.totalQuestions }}</span>
            </div>
            <div class="info-item">
              <span class="label">Tiempo disponible:</span>
              <span class="value">{{ examStore.formattedExamDuration }}</span>
            </div>
            <div class="info-item">
              <span class="label">Puntuación mínima:</span>
              <span class="value">60% ({{ Math.ceil(examStore.examConfig.totalQuestions * 0.6) }} correctas)</span>
            </div>
          </div>

          <div class="rules-section">
            <h3>📝 Reglas del examen:</h3>
            <ul class="rules-list">
              <li>✅ El examen tiene un tiempo límite estricto</li>
              <li>✅ Una vez iniciado, no se puede pausar</li>
              <li>✅ Debes responder todas las preguntas antes del tiempo límite</li>
              <li>✅ Solo se permite una respuesta por pregunta</li>
              <li>✅ No puedes volver a preguntas anteriores</li>
              <li>✅ El examen se enviará automáticamente al terminar el tiempo</li>
              <li>✅ Las preguntas son de selección múltiple con una sola respuesta correcta</li>
            </ul>
          </div>

          <div class="action-buttons">
            <button @click="examStore.cancelExam()" class="cancel-btn">
              Cancelar
            </button>
            <button @click="beginExam" class="begin-exam-btn">
              Comenzar Examen
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pantalla de examen -->
    <div v-if="examStore.examStarted && !examStore.examFinished" class="exam-screen">
      <div class="exam-header">
        <div class="exam-info">
          <h2>Pregunta {{ examStore.currentQuestionIndex + 1 }} de {{ examStore.currentQuestions.length }}</h2>
          <div 
            class="timer" 
            :class="{ 
              'time-warning': examStore.isTimeWarning, 
              'time-critical': examStore.isTimeCritical 
            }"
          >
            ⏱️ {{ examStore.formattedTime }}
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: examStore.progress + '%' }"
          ></div>
        </div>
      </div>

      <div class="question-card">
        <h3>{{ examStore.currentQuestion?.question }}</h3>
        <div class="options-list">
          <button 
            v-for="(option, index) in examStore.currentQuestion?.options" 
            :key="index"
            @click="examStore.answerQuestion(index)"
            :class="['option-btn', { selected: examStore.userAnswers[examStore.currentQuestionIndex] === index }]"
          >
            {{ option }}
          </button>
        </div>
        
        <button 
          @click="examStore.nextQuestion" 
          class="next-question-btn"
          :disabled="examStore.userAnswers[examStore.currentQuestionIndex] === undefined || examStore.userAnswers[examStore.currentQuestionIndex] === null"
        >
          {{ examStore.currentQuestionIndex === examStore.currentQuestions.length - 1 ? 'Finalizar Examen' : 'Siguiente Pregunta' }}
        </button>
      </div>
    </div>

    <!-- Pantalla de resultados -->
    <div v-if="examStore.examFinished" class="results-screen">
      <div class="exam-results">
        <h2>Resultados del Examen</h2>
        
        <div v-if="examStore.timeUp" class="time-up-message">
          <h3>⏰ ¡Tiempo agotado!</h3>
          <p>El examen se envió automáticamente.</p>
        </div>

        <div class="score-card" :class="{
          'perfect': percentage === 100,
          'excellent': percentage >= 90,
          'very-good': percentage >= 80,
          'good': percentage >= 70,
          'passed': percentage >= 60,
          'almost': percentage >= 50,
          'needs-work': percentage >= 40,
          'keep-trying': percentage < 40
        }">
          <div class="score-emoji">{{ motivationalMessage.emoji }}</div>
          <div class="score-main">
            <span class="score-number">{{ examStore.score }}/{{ examStore.currentQuestions.length }}</span>
            <span class="score-percentage">({{ percentage }}%)</span>
          </div>
          <div class="score-title">{{ motivationalMessage.title }}</div>
        </div>

        <div class="motivational-message">
          <p class="main-message">{{ motivationalMessage.message }}</p>
          <p class="subtitle">{{ motivationalMessage.subtitle }}</p>
        </div>

        <div class="action-buttons">
          <button @click="examStore.resetExam" class="retry-btn">
            {{ percentage >= 60 ? 'Hacer Otro Examen' : 'Intentar Nuevamente' }}
          </button>
          <button @click="toggleReview" class="review-btn">
            {{ showReview ? 'Ocultar Revisión' : 'Ver Revisión de Respuestas' }}
          </button>
        </div>

        <div v-if="showReview" class="answers-review">
          <h3>Revisión de respuestas:</h3>
          <div 
            v-for="(question, index) in examStore.currentQuestions" 
            :key="index" 
            class="question-review"
          >
            <div class="review-item">
              <p><strong>Pregunta {{ index + 1 }}:</strong> {{ question.question }}</p>
              <p :class="{
                'correct': examStore.userAnswers[index] === question.correctAnswer, 
                'incorrect': examStore.userAnswers[index] !== question.correctAnswer
              }">
                Tu respuesta: {{ examStore.userAnswers[index] !== null && examStore.userAnswers[index] !== undefined ? question.options[examStore.userAnswers[index]] : 'No respondida' }}
              </p>
              <p class="correct-answer">
                Respuesta correcta: {{ question.options[question.correctAnswer] }}
              </p>
              <p class="explanation">
                <strong>Explicación:</strong> {{ question.explanation }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div> 
  </div>
</template>

<style scoped>
.exam-simulator {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  min-height: 80vh;
  display: flex;
  flex-direction: column;
}

/* Pantalla de selección */
.exam-selection {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 2rem;
}

.selection-card {
  background: white;
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  text-align: center;
  width: 100%;
  max-width: 500px;
}

.selection-card h2 {
  margin-bottom: 2rem;
  color: #333;
}

.tree-select {
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 8px;
  margin: 1rem 0;
  width: 100%;
  max-width: 400px;
  font-size: 1rem;
}

.start-exam-btn {
  padding: 1rem 2rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
  transition: background 0.3s;
  margin-top: 1rem;
  width: 100%;
  max-width: 400px;
}

.start-exam-btn:hover:not(:disabled) {
  background: #1565c0;
  transform: translateY(-2px);
}

.start-exam-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  text-align: center;
}

/* Pantalla de instrucciones */
.instructions-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 1rem;
}

.instructions-container {
  width: 100%;
  max-width: 700px;
}

.instructions-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border: 2px solid #e3f2fd;
}

.instructions-card h2 {
  color: #1e88e5;
  text-align: center;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #e3f2fd;
  padding-bottom: 1rem;
}

.exam-info {
  background: #f8fdff;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  border-left: 4px solid #1e88e5;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.label {
  font-weight: 600;
  color: #555;
}

.value {
  font-weight: 700;
  color: #1e88e5;
}

.rules-section {
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 8px;
}

.rules-section h3 {
  color: #333;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.rules-list {
  padding-left: 1.5rem;
}

.rules-list li {
  margin-bottom: 0.5rem;
  line-height: 1.5;
  color: #2e7d32;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

.cancel-btn {
  padding: 1rem 2rem;
  background: #9e9e9e;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.3s;
  flex: 1;
}

.cancel-btn:hover {
  background: #757575;
}

.begin-exam-btn {
  padding: 1rem 2rem;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 600;
  transition: background 0.3s;
  flex: 1;
}

.begin-exam-btn:hover {
  background: #388e3c;
}

/* Pantalla de examen */
.exam-in-progress-indicator {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 10px 15px;
  margin-bottom: 1rem;
  text-align: center;
  font-weight: bold;
  color: #856404;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.exam-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.exam-header {
  margin-bottom: 2rem;
}

.exam-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.timer {
  font-size: 1.3em;
  font-weight: bold;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  background: #4caf50;
  color: white;
  border: 2px solid #388e3c;
  min-width: 80px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.time-warning {
  background: #ff9800;
  border-color: #f57c00;
  color: white;
  animation: pulse 2s infinite;
}

.time-critical {
  background: #f44336;
  border-color: #d32f2f;
  color: white;
  animation: pulse 0.5s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.7; }
  100% { opacity: 1; }
}

.progress-bar {
  width: 100%;
  height: 10px;
  background: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #4caf50;
  border-radius: 5px;
  transition: width 0.3s;
}

.question-card {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 1.5rem 0;
  flex: 1;
}

.option-btn {
  padding: 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 5px;
  background: white;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s;
}

.option-btn:hover {
  border-color: #1e88e5;
}

.option-btn.selected {
  border-color: #1e88e5;
  background: #e3f2fd;
}

.next-question-btn {
  padding: 1rem 2rem;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.3s;
  font-size: 1rem;
  font-weight: bold;
  margin-top: auto;
}

.next-question-btn:hover:not(:disabled) {
  background: #388e3c;
}

.next-question-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Pantalla de resultados */
.results-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 1rem;
}

.exam-results {
  width: 100%;
  max-width: 700px;
  text-align: center;
}

.time-up-message {
  background: #fff3e0;
  border: 2px solid #ff9800;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  color: #ef6c00;
  text-align: center;
}

/* Tarjeta de puntuación */
.score-card {
  background: white;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
  margin: 2rem auto;
  max-width: 400px;
  border: 4px solid;
  transition: all 0.3s ease;
}

.score-card.perfect {
  border-color: #ffd700;
  background: linear-gradient(135deg, #fff9c4, #fffde7);
}

.score-card.excellent {
  border-color: #4caf50;
  background: linear-gradient(135deg, #e8f5e8, #f1f8e9);
}

.score-card.very-good {
  border-color: #8bc34a;
  background: linear-gradient(135deg, #f1f8e9, #f9fbe7);
}

.score-card.good {
  border-color: #ffc107;
  background: linear-gradient(135deg, #fff8e1, #fffde7);
}

.score-card.passed {
  border-color: #4caf50;
  background: linear-gradient(135deg, #e8f5e8, #f1f8e9);
}

.score-card.almost {
  border-color: #ff9800;
  background: linear-gradient(135deg, #fff3e0, #fff8e1);
}

.score-card.needs-work {
  border-color: #ff9800;
  background: linear-gradient(135deg, #fff3e0, #ffecb3);
}

.score-card.keep-trying {
  border-color: #f44336;
  background: linear-gradient(135deg, #ffebee, #fce4ec);
}

.score-emoji {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.score-main {
  margin-bottom: 1rem;
}

.score-number {
  font-size: 3.5rem;
  font-weight: bold;
  display: block;
  line-height: 1;
}

.score-card.perfect .score-number {
  color: #ff6f00;
}

.score-card.excellent .score-number,
.score-card.very-good .score-number,
.score-card.passed .score-number {
  color: #2e7d32;
}

.score-card.good .score-number,
.score-card.almost .score-number {
  color: #ef6c00;
}

.score-card.needs-work .score-number,
.score-card.keep-trying .score-number {
  color: #c62828;
}

.score-percentage {
  font-size: 1.8rem;
  color: #666;
  font-weight: 600;
}

.score-title {
  font-size: 1.8rem;
  font-weight: bold;
  margin-top: 0.5rem;
}

.score-card.perfect .score-title {
  color: #ff6f00;
  text-shadow: 0 2px 4px rgba(255, 111, 0, 0.2);
}

.score-card.excellent .score-title,
.score-card.very-good .score-title,
.score-card.passed .score-title {
  color: #2e7d32;
}

.score-card.good .score-title,
.score-card.almost .score-title {
  color: #ef6c00;
}

.score-card.needs-work .score-title,
.score-card.keep-trying .score-title {
  color: #c62828;
}

/* Mensaje motivacional */
.motivational-message {
  background: #f8fdff;
  padding: 2rem;
  border-radius: 12px;
  margin: 2rem 0;
  border-left: 6px solid #1e88e5;
}

.main-message {
  font-size: 1.3rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.subtitle {
  font-size: 1.1rem;
  color: #666;
  font-style: italic;
  margin-bottom: 0;
}

/* Botones de acción */
.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin: 3rem 0 2rem;
}

.retry-btn {
  padding: 1.2rem 2.5rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 600;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.3);
}

.retry-btn:hover {
  background: #1565c0;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(30, 136, 229, 0.4);
}

.review-btn {
  padding: 1.2rem 2.5rem;
  background: #ff9800;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 600;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
}

.review-btn:hover {
  background: #f57c00;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(255, 152, 0, 0.4);
}

/* Revisión de respuestas */
.answers-review {
  text-align: left;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid #e0e0e0;
}

.answers-review h3 {
  text-align: center;
  color: #333;
  margin-bottom: 2rem;
  font-size: 1.5rem;
}

.question-review {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border: 1px solid #e0e0e0;
  transition: transform 0.2s;
}

.question-review:hover {
  transform: translateY(-2px);
}

.review-item p {
  margin: 0.75rem 0;
  line-height: 1.6;
}

.correct {
  color: #2e7d32;
  font-weight: bold;
  background: #e8f5e9;
  padding: 0.5rem;
  border-radius: 4px;
  border-left: 4px solid #4caf50;
}

.incorrect {
  color: #c62828;
  font-weight: bold;
  background: #ffebee;
  padding: 0.5rem;
  border-radius: 4px;
  border-left: 4px solid #f44336;
}

.correct-answer {
  color: #2e7d32;
  font-weight: 600;
  background: #f1f8e9;
  padding: 0.5rem;
  border-radius: 4px;
}

.explanation {
  background: #e3f2fd;
  padding: 1rem;
  border-radius: 6px;
  font-style: italic;
  margin-top: 1rem;
  border-left: 4px solid #1e88e5;
}

@media (max-width: 768px) {
  .exam-simulator {
    padding: 10px;
  }
  
  .selection-card,
  .instructions-card {
    padding: 1.5rem;
  }
  
  .exam-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .timer {
    align-self: stretch;
    text-align: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .cancel-btn, .begin-exam-btn, .retry-btn, .review-btn {
    width: 100%;
  }
  
  .info-item {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .score-card {
    padding: 2rem 1.5rem;
    margin: 1rem;
  }
  
  .score-number {
    font-size: 2.8rem;
  }
}
</style>