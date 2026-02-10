<script setup>
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = useRouter()
const store = useAppStore()

const handleLogout = () => {
  store.logout()
  router.push('/login')
}

const navigate = (path) => {
  router.push(path)
}

const toggleLanguage = () => {
  store.setLanguage(store.language === 'ko' ? 'en' : 'ko')
}

const toggleTheme = () => {
  store.setTheme(store.theme === 'dark' ? 'light' : 'dark')
}
</script>

<template>
  <div class="min-h-screen transition-colors duration-300">
    <!-- Header -->
    <header class="fixed top-0 left-0 right-0 z-50 bg-secondary/80 backdrop-blur-md border-b border-theme px-4 sm:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-4 sm:gap-12">
        <div class="flex flex-col cursor-pointer" @click="navigate('/dashboard')">
          <div class="flex items-center leading-none">
            <span class="text-xl font-black italic tracking-tighter text-primary">템포</span>
            <span class="text-xl font-black italic tracking-tighter text-blue-500">템포</span>
          </div>
        </div>

        <nav v-if="store.loggedInEmail || store.isGuest" class="hidden md:flex items-center gap-8">
          <button 
            @click="navigate('/dashboard')" 
            :class="['text-[10px] mono font-bold uppercase tracking-widest transition-colors', $route.path === '/dashboard' ? 'text-blue-500' : 'text-dim hover:text-primary']"
          >
            {{ store.t.dashboard }}
          </button>
          <button 
            @click="navigate('/workout-info')" 
            :class="['text-[10px] mono font-bold uppercase tracking-widest transition-colors', $route.path === '/workout-info' || $route.path === '/visualizer' ? 'text-blue-500' : 'text-dim hover:text-primary']"
          >
            {{ store.t.workout }}
          </button>
          <button 
            v-if="store.userInfo.grade == 1"
            @click="navigate('/admin')" 
            :class="['text-[10px] mono font-bold uppercase tracking-widest transition-colors', $route.path === '/admin' ? 'text-blue-500' : 'text-dim hover:text-primary']"
          >
            {{ store.t.admin }}
          </button>
        </nav>
      </div>

      <div class="flex items-center gap-2 sm:gap-6">
        <button @click="toggleLanguage" class="w-8 h-8 rounded-full border border-theme hover:border-theme-strong flex items-center justify-center text-[9px] mono font-bold text-dim hover:text-primary uppercase transition-all">
          {{ store.language }}
        </button>
        
        <button @click="toggleTheme" class="w-8 h-8 rounded-full border border-theme hover:border-theme-strong flex items-center justify-center transition-all">
          <span v-if="store.theme === 'dark'" class="text-xs">🌙</span>
          <span v-else class="text-xs">☀️</span>
        </button>

        <div v-if="store.loggedInEmail || store.isGuest" class="flex items-center gap-4 pl-4 border-l border-theme">
          <div class="hidden sm:flex flex-col items-end">
            <span class="text-[9px] mono font-bold text-dim uppercase truncate max-w-[120px]">
              {{ store.isGuest ? store.t.guestSession : store.loggedInEmail }}
            </span>
            <span v-if="!store.isGuest" class="text-[8px] font-black italic text-blue-500 uppercase tracking-tighter">LVL_{{ store.userInfo.grade || 0 }}</span>
          </div>
          <button @click="handleLogout" class="w-8 h-8 flex items-center justify-center border border-red-500/20 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-all group" title="LOGOUT">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="pt-24 pb-24 md:pb-12 px-4 sm:px-8 max-w-7xl mx-auto min-h-screen">
      <slot />
    </main>

    <!-- Footer Mobile Nav -->
    <nav v-if="store.loggedInEmail || store.isGuest" class="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-secondary/80 backdrop-blur-md border-t border-theme px-6 h-16 flex items-center justify-between">
      <button @click="navigate('/dashboard')" :class="['flex flex-col items-center gap-1', $route.path === '/dashboard' ? 'text-blue-500' : 'text-dim']">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
        </svg>
        <span class="text-[8px] mono font-bold uppercase">{{ store.t.dashboard }}</span>
      </button>
      <button @click="navigate('/workout-info')" :class="['flex flex-col items-center gap-1', $route.path === '/workout-info' || $route.path === '/visualizer' ? 'text-blue-500' : 'text-dim']">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
        <span class="text-[8px] mono font-bold uppercase">{{ store.t.workout }}</span>
      </button>
      <button v-if="store.userInfo.grade == 1" @click="navigate('/admin')" :class="['flex flex-col items-center gap-1', $route.path === '/admin' ? 'text-blue-500' : 'text-dim']">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/>
        </svg>
        <span class="text-[8px] mono font-bold uppercase">ADMIN</span>
      </button>
      <button @click="navigate('/user-info')" :class="['flex flex-col items-center gap-1', $route.path === '/user-info' ? 'text-blue-500' : 'text-dim']">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
        <span class="text-[8px] mono font-bold uppercase">BIO</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
header {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
