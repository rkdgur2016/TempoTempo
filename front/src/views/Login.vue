<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = useRouter()
const store = useAppStore()

const userEmail = ref('')
const password = ref('')
const message = ref({ text: '', type: null })



const showFeedback = (text, type) => {
  message.value = { text, type }
  if (type === 'success') {
    setTimeout(() => {
      message.value = { text: '', type: null }
    }, 3000)
  }
}

const handleLogin = async () => {
  if (!userEmail.value) {
    showFeedback(store.t.userId, 'error')
    return
  }
  if (!password.value) {
    showFeedback(store.t.enterPassword, 'error')
    return
  }

  try {
    const response = await fetch(`/api/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userEmail.value, password: password.value })
    })

    if (response.ok) {
      const data = await response.json()
      store.login(userEmail.value, {
        height: data.height || 0,
        weight: data.weight || 0,
        skeletalMuscle: data.skeletalMuscle || 0,
        age: data.age || 0,
        gender: data.gender || '',
        level: data.level || 'beginner',
        goal: data.goal || 'hypertrophy',
        subscribeState: data.subscribeState,
        grade: data.grade,
        userId: data.userId // Add userId to the store
      })
      router.push('/dashboard')
    } else {
      showFeedback(store.t.loginFailed, 'error')
    }
  } catch (error) {
    showFeedback(store.t.dbError, 'error')
  }
}

const handleGuestLogin = () => {
  store.loginAsGuest()
  router.push('/user-info')
}
</script>

<template>
  <div class="max-w-md mx-auto mt-4 sm:mt-12 space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div class="text-center space-y-4">
      <h1 class="text-3xl font-black italic tracking-tighter uppercase text-primary leading-tight">
        {{ store.t.sysAuth }}
      </h1>
    </div>

    <!-- Message Alert -->
    <div v-if="message.text" :class="['p-4 border rounded-sm transition-all', message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-500']">
      <p class="text-[10px] mono font-bold uppercase tracking-widest">{{ message.text }}</p>
    </div>

    <form @submit.prevent="handleLogin" class="space-y-6">
      <div class="space-y-2">
        <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.userId }}</label>
        <input 
          v-model="userEmail"
          type="text" 
          autofocus
          class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
          :placeholder="store.t.userId.split('//')[1]?.trim() || 'USER ID'"
        />
      </div>

      <div class="space-y-2">
        <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.password }}</label>
        <input 
          v-model="password"
          type="password" 
          class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
          :placeholder="store.t.password.split('//')[1]?.trim() || '********'"
        />
      </div>

      <button 
        type="submit"
        class="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-sm font-black italic tracking-widest text-sm shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all uppercase"
      >
        {{ store.t.startSystem }}
      </button>
    </form>

    <div class="pt-8 space-y-4 border-t border-theme">
      <button 
        @click="handleGuestLogin"
        class="w-full border border-theme hover:border-theme-strong text-dim hover:text-primary py-4 rounded-sm font-bold tracking-widest text-[10px] transition-all uppercase mono"
      >
        {{ store.t.startAsGuest }}
      </button>
      
      <div class="flex items-center justify-center px-2">
        <router-link to="/signup" class="text-[9px] mono font-bold text-dim hover:text-blue-500 transition-colors uppercase tracking-widest">
          {{ store.t.newAccount }}
        </router-link>
      </div>
    </div>
  </div>
</template>
