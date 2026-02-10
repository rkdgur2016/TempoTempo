<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = useRouter()
const store = useAppStore()

const userEmail = ref('')
const password = ref('')
const confirmPassword = ref('')
const message = ref({ text: '', type: null })



const idRules = computed(() => ({
  length: userEmail.value.length >= 4 && userEmail.value.length <= 12,
  combination: /^(?=.*[a-zA-Z])(?=.*[0-9])/.test(userEmail.value),
  alphanumeric: /^[a-zA-Z0-9]+$/.test(userEmail.value) && !userEmail.value.includes(' ')
}))

const pwRules = computed(() => ({
  length: password.value.length >= 8,
  number: /[0-9]/.test(password.value),
  special: /[!@#$%^&*(),.?":{}|<>]/.test(password.value),
  match: password.value.length > 0 && password.value === confirmPassword.value
}))

const isIdValid = computed(() => idRules.value.length && idRules.value.combination && idRules.value.alphanumeric)
const isPwValid = computed(() => pwRules.value.length && pwRules.value.number && pwRules.value.special)

const showFeedback = (text, type) => {
  message.value = { text, type }
  if (type === 'success') {
    setTimeout(() => {
      message.value = { text: '', type: null }
    }, 3000)
  }
}

const handleSignup = async () => {
  if (!isIdValid.value) {
    showFeedback(store.t.ruleIdLength, 'error')
    return
  }
  if (!isPwValid.value) {
    showFeedback(store.t.rulePwLength, 'error')
    return
  }
  if (!pwRules.value.match) {
    showFeedback(store.t.passwordMismatch, 'error')
    return
  }

  try {
    const response = await fetch(`/api/user/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userEmail.value, password: password.value, name: userEmail.value })
    })

    if (response.ok) {
      showFeedback(store.t.signupSuccess, 'success')
      setTimeout(() => router.push('/login'), 1500)
    } else {
      const errorText = await response.text()
      showFeedback(errorText || store.t.dbError, 'error')
    }
  } catch (error) {
    showFeedback(store.t.dbError, 'error')
  }
}
</script>

<template>
  <div class="max-w-md mx-auto mt-4 sm:mt-10 space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div class="text-center">
      <h1 class="text-3xl font-black italic tracking-tighter uppercase text-primary leading-tight">
        {{ store.t.protocolInit }}
      </h1>
    </div>

    <!-- Message Alert -->
    <div v-if="message.text" :class="['p-4 border rounded-sm transition-all', message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-500']">
      <p class="text-[10px] mono font-bold uppercase tracking-widest">{{ message.text }}</p>
    </div>

    <form @submit.prevent="handleSignup" class="space-y-8">
      <!-- ID Section -->
      <div class="space-y-4">
        <div class="space-y-2">
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.userId }}</label>
          <input 
            v-model="userEmail"
            type="text" 
            class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
            :placeholder="store.t.userId.split('//')[1]?.trim() || 'USER ID'"
          />
        </div>
        <div class="grid grid-cols-2 gap-2 px-1">
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', idRules.length ? 'text-blue-500' : 'text-dim/40']">
            {{ idRules.length ? '✓' : '○' }} {{ store.t.ruleIdLength }}
          </div>
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', idRules.combination ? 'text-blue-500' : 'text-dim/40']">
            {{ idRules.combination ? '✓' : '○' }} {{ store.t.ruleIdCombination }}
          </div>
        </div>
      </div>

      <!-- Password Section -->
      <div class="space-y-4">
        <div class="space-y-2">
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.password }}</label>
          <input 
            v-model="password"
            type="password" 
            class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
            placeholder="********"
          />
        </div>
        <div class="space-y-2">
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.confirmPassword }}</label>
          <input 
            v-model="confirmPassword"
            type="password" 
            class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
            placeholder="********"
          />
        </div>
        <div class="grid grid-cols-2 gap-y-2 gap-x-4 px-1">
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', pwRules.length ? 'text-blue-500' : 'text-dim/40']">
            {{ pwRules.length ? '✓' : '○' }} {{ store.t.rulePwLength }}
          </div>
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', pwRules.number ? 'text-blue-500' : 'text-dim/40']">
            {{ pwRules.number ? '✓' : '○' }} {{ store.t.rulePwNumber }}
          </div>
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', pwRules.special ? 'text-blue-500' : 'text-dim/40']">
            {{ pwRules.special ? '✓' : '○' }} {{ store.t.rulePwSpecial }}
          </div>
          <div :class="['text-[8px] mono font-bold uppercase transition-colors', pwRules.match ? 'text-blue-500' : 'text-dim/40']">
            {{ pwRules.match ? '✓' : '○' }} {{ store.t.pwMatch }}
          </div>
        </div>
      </div>

      <button 
        type="submit"
        :disabled="!isIdValid || !isPwValid || !pwRules.match"
        class="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-theme disabled:text-dim text-white py-5 rounded-sm font-black italic tracking-widest text-sm shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all uppercase"
      >
        {{ store.t.verifyCreate }}
      </button>
    </form>

    <div class="pt-8 text-center border-t border-theme">
      <router-link to="/login" class="text-[10px] mono font-bold text-dim hover:text-primary transition-all uppercase tracking-widest">
        {{ store.t.existingAccount }}
      </router-link>
    </div>
  </div>
</template>
