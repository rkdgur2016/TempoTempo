<script setup>
import { ref, onMounted, computed} from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { calculateTempo } from '../services/tempoService'

const router = useRouter()
const store = useAppStore()

const exercises = ref([])


onMounted(async () => {
  await fetchExercises()
})

const fetchExercises = async () => {
  try {
    const response = await fetch(`/api/admin/exercise/list`)
    if (response.ok) {
      const data = await response.json()
      exercises.value = data
      if (data.length > 0 && !store.workoutInfo.exercise) {
        store.setWorkoutInfo({ exercise: data[0].exerciseName })
      }
    }
  } catch (error) {
    console.error('Error fetching exercises:', error)
  }
}

const handleNumericInput = (val, field) => {
  const num = val === '' ? 0 : parseFloat(val)
  store.setWorkoutInfo({ [field]: num })
}

const handleSubmit = () => {
  const selectedEx = exercises.value.find(ex => ex.exerciseName === store.workoutInfo.exercise)
  const result = calculateTempo(store.userInfo, store.workoutInfo, selectedEx?.intensityFactor || 1.0)
  store.setCalculatedTempo(result)
  router.push('/visualizer')
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-theme pb-8">
      <div>
        <h1 class="text-3xl sm:text-4xl font-black italic tracking-tighter uppercase leading-none">{{ store.t.loadConfig }}</h1>
        <p class="text-[11px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">{{ store.t.movementSelect }}</p>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-12">
      <!-- Movement Selection -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="space-y-4">
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.movementSelect }}</label>
          <div class="grid grid-cols-2 gap-3">
            <button 
              v-for="ex in exercises" :key="ex.id"
              type="button"
              @click="store.setWorkoutInfo({ exercise: ex.exerciseName })"
              :class="['p-4 border rounded-sm transition-all text-left relative group overflow-hidden', store.workoutInfo.exercise === ex.exerciseName ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-secondary border-theme text-dim hover:border-theme-strong hover:text-primary']"
            >
              <div class="relative z-10 flex flex-col">
                <span class="text-[8px] mono font-bold mb-1 opacity-50">{{ ex.category }}</span>
                <span class="text-xs font-black italic uppercase tracking-wider">{{ ex.exerciseName }}</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Numeric Inputs -->
        <div class="space-y-8">
          <div class="grid grid-cols-2 gap-6">
            <div class="space-y-3">
              <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.weight }}</label>
              <div class="flex items-center gap-3">
                <input 
                  :value="store.workoutInfo.weight"
                  @input="e => handleNumericInput(e.target.value, 'weight')"
                  type="number"
                  class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold"
                />
                <span class="text-[10px] mono font-bold text-dim uppercase">KG</span>
              </div>
            </div>
            <div class="space-y-3">
              <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ store.t.reps }}</label>
              <input 
                :value="store.workoutInfo.reps"
                @input="e => handleNumericInput(e.target.value, 'reps')"
                type="number"
                class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold"
              />
            </div>
          </div>

          <div class="p-6 bg-blue-500/5 border border-blue-500/10 rounded-sm space-y-4">
             <div class="flex items-center justify-between">
                <span class="text-[10px] mono font-bold text-blue-500 uppercase tracking-widest">Calculated_Tempo_Matrix</span>
                <div class="h-[1px] flex-1 mx-4 bg-blue-500/20" />
             </div>
             <p class="text-[10px] text-dim leading-relaxed italic">
               * The system will automatically adjust the TUT (Time Under Tension) based on your Skeletal Muscle Index and the selected weight's relative intensity.
             </p>
          </div>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row gap-4 pt-12 border-t border-theme">
        <button 
          type="button"
          @click="router.push('/dashboard')"
          class="flex-1 border border-theme hover:border-theme-strong text-dim hover:text-primary py-5 rounded-sm font-bold tracking-widest text-[10px] transition-all uppercase mono"
        >
          {{ store.t.cancel }}
        </button>
        <button 
          type="submit"
          class="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-sm font-black italic tracking-widest text-sm shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all uppercase flex items-center justify-center gap-4"
        >
          <span>{{ store.t.execute }}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="13 17 18 12 13 7"></polyline>
            <polyline points="6 17 11 12 6 7"></polyline>
          </svg>
        </button>
      </div>
    </form>
  </div>
</template>
