<script setup>
import { useExamStore } from '../store/exam'
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const examStore = useExamStore()
const router = useRouter()

// Iniciar prueba gratuita al montar el componente
onMounted(() => {
  if (!examStore.examStarted || !examStore.isFreeTrial) {
    examStore.startFreeTrial(10)
  }
})

// Computed para el porcentaje
const freeTrialPercentage = computed(() => {
  if (examStore.currentQuestions.length === 0) return 0
  return Math.round((examStore.score / examStore.currentQuestions.length) * 100)
})

// Mensaje motivacional
const freeTrialMessage = computed(() => {
  const percentage = freeTrialPercentage.value
  
  if (percentage >= 80) {
    return {
      title: "¡Excelente! 🎉",
      message: "Tienes un gran conocimiento sobre las normas de tránsito.",
      suggestion: "Crea una cuenta para acceder a más contenido y seguimiento detallado."
    }
  } else if (percentage >= 60) {
    return {
      title: "¡Buen trabajo! 👍",
      message: "Vas por buen camino, pero hay espacio para mejorar.",
      suggestion: "Regístrate para practicar con nuestros árboles de aprendizaje completos."
    }
  } else {
    return {
      title: "¡Sigue practicando! 📚",
      message: "Todos empezamos desde cero. La práctica hace al maestro.",
      suggestion: "Crea una cuenta gratuita para acceder a lecciones estructuradas."
    }
  }
})

// Reiniciar prueba
const resetFreeTrial = () => {
  examStore.resetExam()
  examStore.startFreeTrial(10)
}

// Ir a registro
const goToRegister = () => {
  examStore.resetExam()
  router.push('/')
}
</script>

<template>
  <div class="free-trial-view">
    <!-- Prueba gratuita en curso -->
    <div v-if="examStore.examStarted && examStore.isFreeTrial && !examStore.examFinished" class="exam-container">
      <div class="exam-header">
        <h1>🚗 Prueba Gratuita</h1>
        <div class="exam-info">
          <p>Pregunta {{ examStore.currentQuestionIndex + 1 }} de {{ examStore.currentQuestions.length }}</p>
          <button @click="router.push('/')" class="back-btn">
            ← Volver al Inicio
          </button>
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
          {{ examStore.currentQuestionIndex === examStore.currentQuestions.length - 1 ? 'Finalizar Prueba' : 'Siguiente Pregunta' }}
        </button>
      </div>
    </div>

    <!-- Resultados de la prueba gratuita -->
    <div v-else-if="examStore.examFinished && examStore.isFreeTrial" class="results-container">
      <div class="results-content">
        <h2>🎯 Resultados de tu Prueba Gratuita</h2>
        
        <div class="score-card">
          <div class="score-main">
            <span class="score-number">{{ examStore.score }}/{{ examStore.currentQuestions.length }}</span>
            <span class="score-percentage">({{ freeTrialPercentage }}%)</span>
          </div>
          <div class="score-title">{{ freeTrialMessage.title }}</div>
        </div>

        <div class="results-message">
          <p class="main-message">{{ freeTrialMessage.message }}</p>
          <p class="suggestion">{{ freeTrialMessage.suggestion }}</p>
        </div>

        <div class="results-actions">
          <button @click="resetFreeTrial" class="retry-btn">
            🔄 Intentar Otra Prueba
          </button>
          <button @click="goToRegister" class="register-btn">
            📝 Crear Cuenta Gratis
          </button>
          <button @click="router.push('/')" class="home-btn">
            🏠 Volver al Inicio
          </button>
        </div>
      </div>
    </div>

    <!-- Cargando -->
    <div v-else class="loading-container">
      <div class="loading-content">
        <div class="spinner"></div>
        <h3>Preparando tu prueba gratuita...</h3>
        <p>Cargando 10 preguntas aleatorias</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.free-trial-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Contenedor del examen */
.exam-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  min-height: 100vh;
  background: white;
}

.exam-header {
  text-align: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f0f0;
}

.exam-header h1 {
  color: #1e88e5;
  margin-bottom: 1rem;
  font-size: 2.5rem;
}

.exam-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.exam-info p {
  color: #666;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
}

.back-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.3s;
}

.back-btn:hover {
  background: #5a6268;
}

.question-card {
  background: #f8f9fa;
  padding: 2.5rem;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.question-card h3 {
  margin-bottom: 2rem;
  color: #2c3e50;
  line-height: 1.6;
  font-size: 1.3rem;
  text-align: center;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 2rem 0;
}

.option-btn {
  padding: 1.2rem;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  background: white;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s;
  font-size: 1.1rem;
  font-weight: 500;
}

.option-btn:hover {
  border-color: #1e88e5;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.option-btn.selected {
  border-color: #1e88e5;
  background: #e3f2fd;
  transform: translateY(-2px);
}

.next-question-btn {
  padding: 1.2rem 2rem;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 1.2rem;
  font-weight: bold;
  width: 100%;
  margin-top: 1rem;
}

.next-question-btn:hover:not(:disabled) {
  background: #388e3c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.next-question-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

/* Contenedor de resultados */
.results-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.results-content {
  background: white;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.2);
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.results-content h2 {
  color: #2c3e50;
  margin-bottom: 2rem;
  font-size: 2rem;
}

.score-card {
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  padding: 2.5rem;
  border-radius: 15px;
  margin-bottom: 2rem;
  border: 3px solid #e0e0e0;
}

.score-main {
  margin-bottom: 1rem;
}

.score-number {
  font-size: 4rem;
  font-weight: bold;
  color: #1e88e5;
  display: block;
  line-height: 1;
}

.score-percentage {
  font-size: 2rem;
  color: #666;
  font-weight: 600;
}

.score-title {
  font-size: 1.8rem;
  font-weight: bold;
  color: #2c3e50;
  margin-top: 1rem;
}

.results-message {
  margin-bottom: 2.5rem;
}

.main-message {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 1rem;
  line-height: 1.5;
  font-weight: 500;
}

.suggestion {
  color: #666;
  font-style: italic;
  line-height: 1.4;
  font-size: 1.1rem;
}

.results-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.retry-btn, .register-btn, .home-btn {
  padding: 1.2rem 2rem;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 600;
  transition: all 0.3s;
  width: 100%;
}

.retry-btn {
  background: #6c757d;
  color: white;
}

.retry-btn:hover {
  background: #5a6268;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);
}

.register-btn {
  background: #1e88e5;
  color: white;
}

.register-btn:hover {
  background: #1565c0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.3);
}

.home-btn {
  background: #4caf50;
  color: white;
}

.home-btn:hover {
  background: #388e3c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

/* Contenedor de carga */
.loading-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.loading-content {
  text-align: center;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-content h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.loading-content p {
  opacity: 0.8;
  font-size: 1.1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .exam-container {
    padding: 15px;
  }
  
  .exam-header h1 {
    font-size: 2rem;
  }
  
  .exam-info {
    flex-direction: column;
    text-align: center;
  }
  
  .question-card {
    padding: 1.5rem;
  }
  
  .question-card h3 {
    font-size: 1.1rem;
  }
  
  .option-btn {
    padding: 1rem;
    font-size: 1rem;
  }
  
  .results-content {
    padding: 2rem 1.5rem;
    margin: 1rem;
  }
  
  .results-content h2 {
    font-size: 1.6rem;
  }
  
  .score-number {
    font-size: 3rem;
  }
  
  .score-percentage {
    font-size: 1.5rem;
  }
  
  .score-title {
    font-size: 1.4rem;
  }
  
  .main-message {
    font-size: 1.1rem;
  }
}

@media (max-width: 480px) {
  .exam-header h1 {
    font-size: 1.7rem;
  }
  
  .question-card {
    padding: 1rem;
  }
  
  .results-content {
    padding: 1.5rem 1rem;
  }
  
  .score-card {
    padding: 1.5rem;
  }
  
  .retry-btn, .register-btn, .home-btn {
    padding: 1rem 1.5rem;
    font-size: 1rem;
  }
}
</style>