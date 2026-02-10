import { createRouter, createWebHashHistory } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue')
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('../views/Signup.vue')
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('../views/Dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/user-info',
      name: 'user-info',
      component: () => import('../views/UserInfoForm.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/workout-info',
      name: 'workout-info',
      component: () => import('../views/WorkoutConfig.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/visualizer',
      name: 'visualizer',
      component: () => import('../views/Visualizer.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/Admin.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    }
  ]
})

router.beforeEach((to, from, next) => {
  const store = useAppStore()
  const isAuthenticated = store.loggedInEmail || store.isGuest

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresAdmin && Number(store.userInfo.grade) !== 1) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
