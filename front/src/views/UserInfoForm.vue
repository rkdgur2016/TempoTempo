<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = useRouter()
const store = useAppStore()

const formData = ref({ ...store.userInfo })
const validationErrors = ref({})
const message = ref({ text: '', type: null })

const heightInput = ref(null)
const weightInput = ref(null)
const skeletalMuscleInput = ref(null)
const ageInput = ref(null)



const showFeedback = (text, type) => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = { text: '', type: null }
  }, 3000)
}

const handleNumericInput = (val, field) => {
  const num = val === '' ? 0 : parseFloat(val)
  const errorKey = field

  const parts = val.toString().split('.')
  const isPrecisionError = parts[1] && parts[1].length > 2
  const isExceededError = num > 999.99

  if (num === 0 || val === '') { // Also mark as required if empty or zero
      validationErrors.value[errorKey] = 'required'
  } else if (isExceededError) {
    validationErrors.value[errorKey] = 'exceeded'
  } else if (isPrecisionError) {
    validationErrors.value[errorKey] = 'precision'
  } else {
    validationErrors.value[errorKey] = null
  }

  formData.value[field] = num
}

const handleSubmit = async () => {
  // Clear previous validation errors
  validationErrors.value = {}
  let firstMissingFieldRef = null

  // Validate numeric inputs
  const numericFields = [
      { key: 'height', ref: heightInput },
      { key: 'weight', ref: weightInput },
      { key: 'skeletalMuscle', ref: skeletalMuscleInput },
      { key: 'age', ref: ageInput }
  ]

  for (const field of numericFields) {
      if (!formData.value[field.key] || formData.value[field.key] === 0) {
          validationErrors.value[field.key] = 'required'
          if (!firstMissingFieldRef) {
              firstMissingFieldRef = field.ref
          }
      } else if (validationErrors.value[field.key]) { // Check for other existing numeric errors
          if (!firstMissingFieldRef) {
              firstMissingFieldRef = field.ref
          }
      }
  }

  // Validate gender
  if (!formData.value.gender) {
      validationErrors.value.gender = 'required'
  }

  // Validate goal
  if (!formData.value.goal) {
      validationErrors.value.goal = 'required'
  }

  // Check overall validation state
  const hasErrors = Object.values(validationErrors.value).some(err => err !== null)

  if (hasErrors) {
    showFeedback(store.t.fillAllFields, 'error') // New translation key needed
    // Focus on the first missing input field
    if (firstMissingFieldRef && firstMissingFieldRef.value) {
        firstMissingFieldRef.value.focus()
    }
    return
  }

  if (store.isGuest) {
    store.setUserInfo(formData.value)
    router.push('/workout-info')
    return
  }

  try {
    const response = await fetch(`/api/user/updateBioData`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: store.loggedInEmail, ...formData.value })
    })

    if (response.ok) {
      store.setUserInfo(formData.value)
      router.push('/workout-info')
    } else {
      showFeedback(store.t.saveFailed, 'error')
    }
  } catch (error) {
    showFeedback(store.t.connectionFailed, 'error')
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-theme pb-8">
      <div>
        <h1 class="text-3xl sm:text-4xl font-black italic tracking-tighter uppercase leading-none">{{ store.t.bioMetricMap.split('//')[0] }}</h1>
        <p class="text-[11px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">{{ store.t.bioMetricMap.split('//')[1] }}</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
        <span class="text-[10px] mono font-bold text-primary uppercase tracking-[0.2em]">Live_Calibration</span>
      </div>
    </div>

    <!-- Alert -->
    <div v-if="message.text" :class="['p-4 border rounded-sm transition-all', message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-500']">
      <p class="text-[10px] mono font-bold uppercase tracking-widest">{{ message.text }}</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-10">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="field in ['height', 'weight', 'skeletalMuscle', 'age']" :key="field" class="space-y-4">
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t[field] }}</label>
          <div class="relative group">
            <input 
              :ref="field === 'height' ? heightInput : field === 'weight' ? weightInput : field === 'skeletalMuscle' ? skeletalMuscleInput : ageInput"
              :value="formData[field]"
              @input="e => handleNumericInput(e.target.value, field)"
              type="number"
              step="0.1"
              :class="['w-full bg-secondary px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30', validationErrors[field] ? 'border border-red-500' : 'border border-theme hover:border-theme-strong focus:border-blue-500']"
            />
            <div v-if="validationErrors[field]" class="absolute -bottom-6 left-1 text-[8px] mono font-bold uppercase animate-in fade-in slide-in-from-top-1" :class="validationErrors[field] === 'required' ? 'text-red-500' : 'text-red-500'">
              {{ validationErrors[field] === 'exceeded' ? store.t.valueExceeded : validationErrors[field] === 'precision' ? store.t.invalidPrecision : store.t.required }}
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1" :class="{'text-red-500': validationErrors.gender}">{{ store.t.gender }}</label>
        <div :class="['grid grid-cols-1 sm:grid-cols-2 gap-4', {'border border-red-500 rounded-sm p-1': validationErrors.gender}]">
          <button 
            type="button"
            @click="formData.gender = 1"
            :class="['p-6 border rounded-sm transition-all group relative overflow-hidden', formData.gender == 1 ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-secondary border-theme text-dim hover:border-theme-strong hover:text-primary']"
          >
            <div class="relative z-10 flex flex-col items-center">
              <span class="text-sm font-black italic uppercase tracking-widest">MALE</span>
            </div>
          </button>
          <button 
            type="button"
            @click="formData.gender = 2"
            :class="['p-6 border rounded-sm transition-all group relative overflow-hidden', formData.gender == 2 ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-secondary border-theme text-dim hover:border-theme-strong hover:text-primary']"
          >
            <div class="relative z-10 flex flex-col items-center">
              <span class="text-sm font-black italic uppercase tracking-widest">FEMALE</span>
            </div>
          </button>
        </div>
        <div v-if="validationErrors.gender === 'required'" class="text-[8px] mono font-bold uppercase animate-in fade-in slide-in-from-top-1 text-red-500">
            {{ store.t.required }}
        </div>
      </div>

      <div class="space-y-6">
        <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1" :class="{'text-red-500': validationErrors.goal}">{{ store.t.trainingGoal }}</label>
        <div :class="['grid grid-cols-1 sm:grid-cols-3 gap-4', {'border border-red-500 rounded-sm p-1': validationErrors.goal}]">
          <button 
            v-for="goal in ['hypertrophy', 'strength', 'endurance']" 
            :key="goal"
            type="button"
            @click="formData.goal = goal"
            :class="['p-6 border rounded-sm transition-all group relative overflow-hidden', formData.goal === goal ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-secondary border-theme text-dim hover:border-theme-strong hover:text-primary']"
          >
            <div class="relative z-10 flex flex-col items-center">
              <span class="text-[9px] mono font-bold mb-2 opacity-50">{{ goal.toUpperCase() }}</span>
              <span class="text-sm font-black italic uppercase tracking-widest">{{ store.t[goal] }}</span>
            </div>
            <div v-if="formData.goal === goal" class="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
          </button>
        </div>
        <div v-if="validationErrors.goal === 'required'" class="text-[8px] mono font-bold uppercase animate-in fade-in slide-in-from-top-1 text-red-500">
            {{ store.t.required }}
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-4 pt-8">
        <button 
          type="button"
          @click="router.back()"
          class="flex-1 border border-theme hover:border-theme-strong text-dim hover:text-primary py-5 rounded-sm font-bold tracking-widest text-[10px] transition-all uppercase mono"
        >
          {{ store.t.cancel }}
        </button>
        <button 
          type="submit"
          class="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-sm font-black italic tracking-widest text-sm shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all uppercase"
        >
          {{ store.t.syncData }}
        </button>
      </div>
    </form>
  </div>
</template>
