<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'

const router = useRouter()
const authStore = useAuthStore()
const isMenuOpen = ref(false)

const logout = () => {
  authStore.logout()
  router.push('/')
  isMenuOpen.value = false
}

const isActiveRoute = (route) => {
  return router.currentRoute.value.path === route
}

const navigateTo = (route) => {
  router.push(route)
  isMenuOpen.value = false
}
</script>

<template>
  <header class="app-header">
    <div class="logo" @click="navigateTo('/')">
      <h2>Licencia Clase B</h2>
    </div>
    
    <nav :class="['nav', { open: isMenuOpen }]">
      <router-link 
        to="/" 
        :class="{ active: isActiveRoute('/') }"
        @click="isMenuOpen = false"
      >
        Inicio
      </router-link>
      
      <router-link 
        v-if="authStore.isAuthenticated"
        to="/learning-path" 
        :class="{ active: isActiveRoute('/learning-path') }"
        @click="isMenuOpen = false"
      >
        Aprender
      </router-link>
      
      <router-link 
        v-if="authStore.isAuthenticated"
        to="/exam-simulator" 
        :class="{ active: isActiveRoute('/exam-simulator') }"
        @click="isMenuOpen = false"
      >
        Examen
      </router-link>
      
      <router-link 
        v-if="authStore.isAuthenticated"
        to="/dashboard" 
        :class="{ active: isActiveRoute('/dashboard') }"
        @click="isMenuOpen = false"
      >
        Progreso
      </router-link>
      
      <div v-if="authStore.isAuthenticated" class="user-section">
        <span>Hola, {{ authStore.user?.name }}</span>
        <button @click="logout" class="logout-btn">Cerrar Sesión</button>
      </div>
      
      <div v-else class="auth-links">
        <router-link to="/" @click="isMenuOpen = false">Iniciar Sesión</router-link>
      </div>
    </nav>

    <button class="menu-toggle" @click="isMenuOpen = !isMenuOpen">
      ☰
    </button>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.logo {
  cursor: pointer;
}

.logo h2 {
  color: #1e88e5;
  margin: 0;
}

.nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav a {
  text-decoration: none;
  color: #333;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  transition: background 0.3s;
}

.nav a:hover {
  background: #f5f5f5;
}

.nav a.active {
  background: #1e88e5;
  color: white;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: 1rem;
}

.logout-btn {
  padding: 0.5rem 1rem;
  background: #ff4757;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.9rem;
}

.auth-links {
  margin-left: 1rem;
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
}

@media (max-width: 768px) {
  .nav {
    display: none;
    flex-direction: column;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    padding: 1rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    gap: 1rem;
  }

  .nav.open {
    display: flex;
  }

  .user-section {
    flex-direction: column;
    gap: 0.5rem;
    margin-left: 0;
  }

  .menu-toggle {
    display: block;
  }
}
</style>