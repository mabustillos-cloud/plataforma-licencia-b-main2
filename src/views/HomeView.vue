<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const router = useRouter() // Lo guardamos para 'Prueba Gratis'
const authStore = useAuthStore()

const showLogin = ref(true)
const isLoading = ref(false)
const errorMessage = ref('')

// Datos de formularios
const loginData = ref({ email: '', password: '' })
const registerData = ref({ 
  name: '', 
  email: '', 
  password: '', 
  confirmPassword: '' 
})

onMounted(() => {
  if (authStore.isAuthenticated) {
    // Si ya está logueado (por refrescar la pág),
    // el "Guardia" del router (que haremos en el paso 3)
    // nos redirigirá automáticamente.
    console.log('Usuario ya autenticado (detectado por HomeView)');
  }
})

const handleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''
  
  const result = await authStore.login(loginData.value.email, loginData.value.password)
  
  if (result.success) {
    // ¡YA NO REDIRIGIMOS AQUÍ!
    // router.push('/dashboard') // <-- BORRADO
    // El "Guardia" del router (router/index.js) lo hará.
  } else {
    errorMessage.value = result.error
  }
  
  isLoading.value = false
}

const handleRegister = async () => {
  if (registerData.value.password !== registerData.value.confirmPassword) {
    errorMessage.value = 'Las contraseñas no coinciden'
    return
  }

  isLoading.value = true
  errorMessage.value = ''
  
  const result = await authStore.register(registerData.value)
  
  if (result.success) {
    // ¡YA NO REDIRIGIMOS AQUÍ!
    // router.push('/dashboard') // <-- BORRADO
  } else {
    errorMessage.value = result.error
  }
  
  isLoading.value = false
}

const handleGoogleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''
  
  const result = await authStore.loginWithGoogle() 
  
  if (result.success) {
    // ¡YA NO REDIRIGIMOS AQUÍ!
    // router.push('/dashboard') // <-- BORRADO
  } else {
    errorMessage.value = result.error
  }
  
  isLoading.value = false
}

const toggleAuthMode = () => {
  showLogin.value = !showLogin.value
  errorMessage.value = ''
}

const startFreeTrial = () => {
  router.push('/prueba-gratis')
}
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <h1>Prepárate para tu Licencia Clase B 🚗</h1>
        <p class="hero-subtitle">La plataforma más completa para obtener tu licencia de conducir en Chile</p>

        <div class="hero-features">
          <div class="feature">
            <span class="feature-icon">📚</span>
            <span>Lecciones completas</span>
          </div>
          <div class="feature">
            <span class="feature-icon">🎯</span>
            <span>Exámenes simulados</span>
          </div>
          <div class="feature">
            <span class="feature-icon">📊</span>
            <span>Seguimiento de progreso</span>
          </div>
        </div>

        <button @click="startFreeTrial" class="free-trial-btn">
          🚀 Probar Gratis - 10 Preguntas
        </button>

        <p class="trial-note">Sin registro requerido - Prueba inmediata</p>
      </div>
    </section>

    <div class="auth-container">
      <div class="auth-tabs">
        <button
          :class="['tab', { active: showLogin }]"
          @click="toggleAuthMode"
        >
          Iniciar Sesión
        </button>
        <button
          :class="['tab', { active: !showLogin }]"
          @click="toggleAuthMode"
        >
          Registrarse
        </button>
      </div>

      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <form v-if="showLogin" @submit.prevent="handleLogin" class="auth-form">
        <h2>Ingresa a tu cuenta</h2>
        <input
          v-model="loginData.email"
          type="email"
          placeholder="Correo electrónico"
          required
        >
        <input
          v-model="loginData.password"
          type="password"
          placeholder="Contraseña"
          required
        >
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Cargando...' : 'Iniciar Sesión' }}
        </button>
      </form>

      <form v-else @submit.prevent="handleRegister" class="auth-form">
        <h2>Crear cuenta nueva</h2>
        <input
          v-model="registerData.name"
          type="text"
          placeholder="Nombre completo"
          required
        >
        <input
          v-model="registerData.email"
          type="email"
          placeholder="Correo electrónico"
          required
        >
        <input
          v-model="registerData.password"
          type="password"
          placeholder="Contraseña"
          required
        >
        <input
          v-model="registerData.confirmPassword"
          type="password"
          placeholder="Confirmar contraseña"
          required
        >
        <button type="submit" :disabled="isLoading">
          {{ isLoading ? 'Cargando...' : 'Registrarse' }}
        </button>
      </form>

      <div class="divider" v-if="showLogin">
        <span>O</span>
      </div>

      <button @click="handleGoogleLogin" class="google-btn" v-if="showLogin" :disabled="isLoading">
        <svg viewBox="0 0 48 48" width="24px" height="24px" style="margin-right: 8px;"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path><path fill="none" d="M0 0h48v48H0z"></path></svg>
        <span>Iniciar sesión con Google</span>
      </button>

      <div v-if="showLogin" class="demo-account">
        <p><strong>Cuenta de prueba:</strong></p>
        <p>Email: demo@test.com</p>
        <p>Contraseña: password123</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/*
  ... (TU CSS ORIGINAL VA AQUÍ) ...
*/
.home {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.hero {
  text-align: center;
  padding: 4rem 2rem;
  color: white;
}
.hero-content h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: 700;
}
.hero-subtitle {
  font-size: 1.3rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}
.hero-features {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin: 2rem 0;
  flex-wrap: wrap;
}
.feature {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 1rem 1.5rem;
  border-radius: 10px;
  backdrop-filter: blur(10px);
}
.feature-icon {
  font-size: 1.5rem;
}
.free-trial-btn {
  background: #4caf50;
  color: white;
  border: none;
  padding: 1.5rem 3rem;
  border-radius: 12px;
  font-size: 1.3rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
  margin: 2rem 0;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
}
.free-trial-btn:hover {
  background: #388e3c;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}
.trial-note {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
}
.auth-container {
  background: white;
  margin: 2rem auto;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
  max-width: 400px;
}
.auth-tabs {
  display: flex;
  margin-bottom: 1rem;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}
.tab {
  flex: 1;
  padding: 1rem;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 600;
}
.tab.active {
  background: #1e88e5;
  color: white;
}
.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 0.75rem;
  border-radius: 5px;
  margin-bottom: 1rem;
  text-align: center;
}
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.auth-form h2 {
  text-align: center;
  color: #333;
  margin-bottom: 0.5rem;
}
.auth-form input {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 1rem;
}
.auth-form input:focus {
  outline: none;
  border-color: #1e88e5;
}
.auth-form button {
  padding: 0.75rem;
  background: #1e88e5;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.3s;
}
.auth-form button:hover:not(:disabled) {
  background: #1565c0;
}
.auth-form button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.demo-account {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #e3f2fd;
  border-radius: 5px;
  text-align: center;
}
.demo-account p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
}
/* Responsive */
@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 2rem;
  }

  .hero-subtitle {
    font-size: 1.1rem;
  }

  .hero-features {
    flex-direction: column;
    align-items: center;
    gap: 1rem;
  }

  .free-trial-btn {
    padding: 1.2rem 2rem;
    font-size: 1.1rem;
  }
}
@media (max-width: 480px) {
  .hero {
    padding: 2rem 1rem;
  }

  .auth-container {
    padding: 1.5rem;
    margin: 1rem;
  }
}

/* ================================== */
/* ESTILOS NUEVOS AÑADIDOS       */
/* ================================== */
.divider {
  text-align: center;
  margin: 1.5rem 0;
  color: #aaa;
  position: relative;
}
.divider span {
  background: white;
  padding: 0 1rem;
  position: relative;
  z-index: 1;
}
.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: #e0e0e0;
  z-index: 0;
}

.google-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem;
  background: white;
  color: #444;
  border: 1px solid #ddd;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s;
}
.google-btn:hover:not(:disabled) {
  background: #f8f8f8;
  border-color: #ccc;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.google-btn:disabled {
  background: #f5f5f5;
  color: #aaa;
  cursor: not-allowed;
}
</style>
