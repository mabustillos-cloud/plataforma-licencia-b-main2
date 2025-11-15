// router/index.js (Versión Simple)

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'

// --- IMPORTAR VISTAS ---
import HomeView from '../views/HomeView.vue'
import DashboardView from '../views/DashboardView.vue'
import LearningPathView from '../views/LearningPathView.vue'
import TreeDetailView from '../views/TreeDetailView.vue'
import ExamSimulatorView from '../views/ExamSimulatorView.vue'
import PruebaGratisView from '../views/PruebaGratisView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// --- DEFINIR RUTAS ---
const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    meta: { requiresAuth: true }
  },
  {
    path: '/learning-path',
    name: 'LearningPath',
    component: LearningPathView,
    meta: { requiresAuth: true }
  },
  {
    path: '/tree/:id',
    name: 'TreeDetail',
    component: TreeDetailView,
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/exam-simulator',
    name: 'ExamSimulator',
    component: ExamSimulatorView,
    meta: { requiresAuth: true }
  },
  {
    path: '/prueba-gratis',
    name: 'PruebaGratis',
    component: PruebaGratisView,
    meta: { requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/')
  } else if (authStore.isAuthenticated && to.path === '/') {
    next('/dashboard')
  } else {
    next()
  }
})

export default router