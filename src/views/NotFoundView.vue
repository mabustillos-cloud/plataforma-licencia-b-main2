<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="not-found">
    <div class="error-content">
      <h1>404</h1>
      <h2>Página no encontrada</h2>
      <p>La página que estás buscando no existe.</p>
      <button @click="goHome" class="home-btn">
        Volver al Inicio
      </button>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 2rem;
}

.error-content {
  text-align: center;
}

.error-content h1 {
  font-size: 6rem;
  color: #1e88e5;
  margin: 0;
}

.error-content h2 {
  color: #333;
  margin-bottom: 1rem;
}

.error-content p {
  color: #666;
  margin-bottom: 2rem;
}

.home-btn {
  padding: 1rem 2rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1.1rem;
}

.home-btn:hover {
  background: #1565c0;
}
</style>