<script setup>
import AppHeader from './components/common/AppHeader.vue'
import AppFooter from './components/common/AppFooter.vue';
import { useExamStore } from './store/exam'
import { useRouter } from 'vue-router'

const examStore = useExamStore()
const router = useRouter()

const goToExam = () => {
  router.push('/exam-simulator') // Coincide con tu ruta en index.js
}
</script>

<template>
  <div id="app">
    <!-- Indicador global de examen en curso -->
    <div v-if="examStore.examStarted && !examStore.examFinished" class="global-exam-indicator">
      <div class="indicator-content">
        <span class="exam-warning">⚠️ EXAMEN EN CURSO</span>
        <span class="timer-info">⏱️ Tiempo restante: {{ examStore.formattedTime }}</span>
        <button @click="goToExam" class="back-to-exam-btn">
          Volver al Examen
        </button>
      </div>
    </div>

    <AppHeader />
    <main class="main-content" :class="{ 'with-exam-indicator': examStore.examStarted && !examStore.examFinished }">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Roboto', sans-serif;
  background-color: #f5f7fa;
  color: #333;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding-top: 20px; /* Espacio para el header fijo */
}

/* Estilos para el indicador global de examen */
.global-exam-indicator {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  color: white;
  padding: 12px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
  position: sticky;
  top: 0;
  z-index: 1000;
  animation: pulse-alert 2s infinite;
}

.indicator-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.exam-warning {
  font-weight: bold;
  font-size: 1.1em;
  display: flex;
  align-items: center;
  gap: 8px;
}

.timer-info {
  font-weight: 600;
  font-size: 1em;
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-to-exam-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s;
  backdrop-filter: blur(10px);
}

.back-to-exam-btn:hover {
  background: white;
  color: #ff6b6b;
  transform: translateY(-2px);
}

@keyframes pulse-alert {
  0% {
    box-shadow: 0 2px 10px rgba(255, 107, 107, 0.4);
  }
  50% {
    box-shadow: 0 2px 20px rgba(255, 107, 107, 0.8);
  }
  100% {
    box-shadow: 0 2px 10px rgba(255, 107, 107, 0.4);
  }
}

/* Ajustar el contenido principal cuando hay indicador */
.main-content.with-exam-indicator {
  padding-top: 0; /* El header ya tiene su propio espacio */
}

/* Estilos responsivos */
@media (max-width: 768px) {
  .indicator-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
  
  .back-to-exam-btn {
    width: 100%;
    max-width: 200px;
  }
  
  .global-exam-indicator {
    position: relative; /* En móvil, no sticky para mejor experiencia */
  }
}
</style>