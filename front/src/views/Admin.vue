<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const router = useRouter()
const store = useAppStore()

const exercises = ref([])
const newExercise = ref({
  exerciseName: '',
  category: 'UPPER_BODY',
  intensityFactor: 1.0,
  creatorId: store.userInfo.userId // Use userId from store.userInfo
})
const message = ref({ text: '', type: null })



const categories = [
  { id: 'UPPER_BODY', label: store.t.upperBody },
  { id: 'LOWER_BODY', label: store.t.lowerBody },
  { id: 'CORE', label: store.t.core },
  { id: 'FULL_BODY', label: store.t.fullBody }
]

const showFeedback = (text, type) => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = { text: '', type: null }
  }, 3000)
}

onMounted(async () => {
  if (Number(store.userInfo.grade) !== 1) {
    router.push('/dashboard')
    return
  }
  await fetchExercises()
})

const fetchExercises = async () => {
  try {
    const response = await fetch(`/api/admin/exercise/list`)
    if (response.ok) {
      exercises.value = await response.json()
    }
  } catch (error) {
    showFeedback(store.t.networkSyncFailed, 'error')
  }
}

const handleAddExercise = async () => {
  if (!newExercise.value.exerciseName) return

  // console.log('Attempting to add exercise. LoggedInEmail:', store.loggedInEmail); // Removed for production
  // console.log('New Exercise Data before sending:', JSON.stringify(newExercise.value)); // Removed for production

  try {
    const response = await fetch(`/api/admin/exercise/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newExercise.value)
    })

    if (response.ok) {
      showFeedback(store.t.exerciseSaved, 'success')
      newExercise.value = { exerciseName: '', category: 'UPPER_BODY', intensityFactor: 1.0, creatorId: store.userInfo.userId } // Re-initialize creatorId
      await fetchExercises()
    } else {
      showFeedback(store.t.deploymentError, 'error')
    }
  } catch (error) {
    showFeedback(store.t.networkSyncFailed, 'error')
  }
}

const handleDelete = async (id) => {
  if (!confirm(store.t.deleteConfirm)) return

  try {
    const response = await fetch(`/api/admin/exercise/delete/${id}`, {
      method: 'DELETE'
    })

    if (response.ok) {
      await fetchExercises()
    }
  } catch (error) {
    showFeedback(store.t.networkSyncFailed, 'error')
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-theme pb-8 relative">
      <div class="absolute -top-12 left-0 text-[10px] mono font-bold text-red-500/50 uppercase tracking-[0.5em] animate-pulse">
        ADMIN_RESTRICTED_ACCESS
      </div>
      <div>
        <h1 class="text-3xl sm:text-4xl font-black italic tracking-tighter uppercase leading-none">{{ store.t.adminCenter }}</h1>
        <p class="text-[11px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">{{ store.t.adminAuthStatus }}: LVL_{{ store.userInfo.grade }}</p>
      </div>
      <div class="flex items-center gap-4 bg-red-500/5 px-6 py-3 border border-red-500/10 rounded-sm">
        <div class="w-2 h-2 rounded-full bg-red-500 animate-ping" />
        <span class="text-[10px] mono font-bold text-red-500 uppercase tracking-widest">Live_Database_Sync</span>
      </div>
    </div>

    <div v-if="message.text" :class="['p-4 border rounded-sm', message.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-blue-500/10 border-blue-500/30 text-blue-500']">
      <p class="text-[10px] mono font-bold uppercase tracking-widest">{{ message.text }}</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <!-- Add Exercise Form -->
      <div class="lg:col-span-1 space-y-8">
        <div class="space-y-4">
          <h2 class="text-sm font-black italic uppercase tracking-widest border-l-4 border-blue-600 pl-3">
            {{ store.t.addExercise }}
          </h2>
          <form @submit.prevent="handleAddExercise" class="space-y-6">
            <div class="space-y-2">
              <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.movementName }}</label>
              <input 
                v-model="newExercise.exerciseName"
                type="text" 
                class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none text-sm font-bold placeholder:text-dim/30"
                :placeholder="store.t.movementPlaceholder"
              />
            </div>

            <div class="space-y-2">
              <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.targetArea }}</label>
              <select 
                v-model="newExercise.category"
                class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none text-sm font-bold uppercase tracking-widest appearance-none"
              >
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.label }}</option>
              </select>
            </div>

            <div class="space-y-2">
              <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.intensityWeight }}</label>
              <input 
                v-model="newExercise.intensityFactor"
                type="number" step="0.1"
                class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none text-sm font-bold"
              />
              <p class="text-[8px] mono text-dim leading-relaxed uppercase">{{ store.t.intensityGuide }}</p>
            </div>

            <button 
              type="submit"
              class="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 rounded-sm font-black italic tracking-widest text-sm shadow-xl shadow-blue-600/20 transition-all uppercase"
            >
              {{ store.t.deployMovement }}
            </button>
          </form>
        </div>

        <div class="p-6 bg-secondary border border-theme rounded-sm space-y-4">
          <h3 class="text-[10px] mono font-black uppercase text-primary tracking-widest italic">{{ store.t.adminGuidelines }}</h3>
          <p class="text-[9px] text-dim leading-relaxed uppercase tracking-wider">{{ store.t.adminGuidelineText }}</p>
        </div>
      </div>

      <!-- Exercise Table -->
      <div class="lg:col-span-2 space-y-4">
         <div class="flex items-center justify-between border-b border-theme pb-4">
            <h2 class="text-sm font-black italic uppercase tracking-widest">{{ store.t.movementDatabase }}</h2>
            <span class="text-[10px] mono font-bold text-blue-500">{{ exercises.length }} {{ store.t.nodesActive }}</span>
         </div>

         <div class="overflow-x-auto custom-scrollbar">
            <table class="w-full text-left border-collapse">
               <thead>
                  <tr class="text-[9px] mono font-bold text-dim uppercase tracking-widest bg-secondary/50">
                     <th class="px-6 py-4 border-b border-theme">ID</th>
                     <th class="px-6 py-4 border-b border-theme">{{ store.t.movementName }}</th>
                     <th class="px-6 py-4 border-b border-theme">{{ store.t.categoryLabel }}</th>
                     <th class="px-6 py-4 border-b border-theme">{{ store.t.intensityLabel }}</th>
                     <th class="px-6 py-4 border-b border-theme text-right">{{ store.t.managementLabel }}</th>
                  </tr>
               </thead>
               <tbody class="divide-y divide-theme">
                  <tr v-for="ex in exercises" :key="ex.id" class="group hover:bg-secondary/50 transition-colors">
                     <td class="px-6 py-4 text-[9px] mono font-bold text-dim">#{{ ex.id }}</td>
                     <td class="px-6 py-4 text-xs font-black italic uppercase text-primary tracking-wider">{{ ex.exerciseName }}</td>
                     <td class="px-6 py-4">
                        <span class="px-2 py-1 bg-primary/5 text-[8px] mono font-bold text-primary rounded-sm uppercase">{{ ex.category }}</span>
                     </td>
                     <td class="px-6 py-4">
                        <div class="flex items-center gap-2">
                           <div class="h-1 flex-1 max-w-[40px] bg-theme overflow-hidden rounded-full">
                              <div class="h-full bg-blue-500" :style="{ width: (ex.intensityFactor / 2 * 100) + '%' }" />
                           </div>
                           <span class="text-[9px] mono font-bold text-blue-500">{{ ex.intensityFactor }}x</span>
                        </div>
                     </td>
                     <td class="px-6 py-4 text-right">
                        <button 
                          @click="handleDelete(ex.id)"
                          class="text-[9px] mono font-bold text-red-500/40 hover:text-red-500 uppercase transition-all"
                        >
                          {{ store.t.delete }}
                        </button>
                     </td>
                  </tr>
                  <tr v-if="exercises.length === 0">
                    <td colspan="5" class="px-6 py-12 text-center text-[10px] mono font-bold text-dim uppercase tracking-widest">
                       {{ store.t.noMovementsIndexed }}
                    </td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>
    </div>
  </div>
</template>