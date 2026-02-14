<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import { calculateLocalTempo, fetchTempoPreview } from '../services/tempoService' // Renamed calculateTempo
import { useDebounceFn } from '@vueuse/core' // Import useDebounceFn

const router = useRouter()
const store = useAppStore()

const exercises = ref([])
const selectedGoal = ref('HYPERTROPHY'); // Default goal
const selectedCategory = ref('FULL_BODY'); // Default category for filtering
const searchQuery = ref(''); // New reactive variable for search query
const tempoResult = ref({ eccentric: 0, pause: 0, concentric: 0 });
const editableTempo = ref({ eccentric: 0, pause: 0, concentric: 0 });

const categories = [ // Categories for display and filtering
  { id: 'UPPER_BODY', label: store.t.upperBody },
  { id: 'LOWER_BODY', label: store.t.lowerBody },
  { id: 'CORE', label: store.t.core },
  { id: 'FULL_BODY', label: store.t.fullBody },
  { id: '', label: store.t.allCategories } // Option to show all
];

onMounted(async () => {
  await fetchExercises(selectedCategory.value, searchQuery.value)
})

const fetchExercises = async (category = '', search = '') => { // Accept optional category and search parameters
  try {
    let url = `/api/admin/exercise/list?`;
    if (category) {
      url += `category=${category}&`;
    }
    if (search) {
      url += `search=${encodeURIComponent(search)}&`;
    }
    url = url.slice(0, -1); // Remove trailing '&' or '?'

    const response = await fetch(url)
    if (response.ok) {
      const data = await response.json()
      exercises.value = data.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName)) // Client-side sort
      // If no exercise is currently selected, default to the first available after filtering
      if (exercises.value.length > 0 && !store.workoutInfo.exercise) { // Use exercises.value here
        store.setWorkoutInfo({ exercise: exercises.value[0].exerciseName })
      } else if (exercises.value.length > 0 && !exercises.value.some(ex => ex.exerciseName === store.workoutInfo.exercise)) { // Use exercises.value here
        // If current selected exercise is not in the filtered list, reset to first
        store.setWorkoutInfo({ exercise: exercises.value[0].exerciseName })
      }
      // If filtered list is empty, clear selected exercise
      if (exercises.value.length === 0) { // Use exercises.value here
        store.setWorkoutInfo({ exercise: '' });
      }

    }
  } catch (error) {
    console.error('Error fetching exercises:', error)
  }
}

// Debounced version of fetchExercises for search input
const debouncedFetchExercises = useDebounceFn(() => {
  fetchExercises(selectedCategory.value, searchQuery.value);
}, 300); // 300ms debounce

const handleNumericInput = (val, field) => {
  const num = val === '' ? 0 : parseFloat(val)
  store.setWorkoutInfo({ [field]: num })
}

const fetchAndSetTempoPreview = async () => {
  const goal = selectedGoal.value;
  const liftWeight = store.workoutInfo.weight;
  let bodyWeight = store.userInfo.weight; // Assuming userInfo.weight is body weight from store
  const reps = store.workoutInfo.reps;

  // Use a default bodyWeight if user's bodyWeight is 0 or null, for calculation preview
  if (!bodyWeight || bodyWeight <= 0) {
    bodyWeight = 70; // Default to 70kg for calculation preview purposes
  }

  if (goal && liftWeight > 0 && reps > 0) {
    const result = await fetchTempoPreview(goal, liftWeight, bodyWeight, reps);
    if (result) {
      tempoResult.value = result;
      // Initialize editableTempo with calculated values, ensuring all properties are copied
      editableTempo.value = { 
        eccentric: parseFloat(result.eccentric.toFixed(1)),
        pause: parseFloat(result.pause.toFixed(1)),
        concentric: parseFloat(result.concentric.toFixed(1)),
        singleRepDuration: parseFloat(result.singleRepDuration.toFixed(1)), // Ensure this is also formatted
        totalSetDuration: parseFloat(result.totalSetDuration.toFixed(1)),
        analysisNote: result.analysisNote
      };
    } else {
      // fetchTempoPreview returned null, not updating tempo.
    }
  } else {
    // Skipping tempo preview fetch due to invalid inputs.
  }
};

// Debounced version of fetchAndSetTempoPreview for tempo input changes
const debouncedFetchAndSetTempoPreview = useDebounceFn(() => {
  fetchAndSetTempoPreview();
}, 300); // 300ms debounce for tempo preview updates


watch([selectedGoal, () => store.workoutInfo.weight, () => store.workoutInfo.reps, selectedCategory, searchQuery, 
       () => editableTempo.value.eccentric, () => editableTempo.value.pause, () => editableTempo.value.concentric], 
       ([newGoal, newWeight, newReps, newCategory, newSearch, newEccentric, newPause, newConcentric], 
        [oldGoal, oldWeight, oldReps, oldCategory, oldSearch, oldEccentric, oldPause, oldConcentric]) => {
  // Refetch exercises if category or search query changes
  if (newCategory !== oldCategory || newSearch !== oldSearch) {
      debouncedFetchExercises(); // Use debounced version for search
  }
  
  // Debounce API call for tempo preview changes (weight, reps, goal, or editable tempo)
  const isTempoInputChanged = 
    newGoal !== oldGoal || 
    newWeight !== oldWeight || 
    newReps !== oldReps || 
    newEccentric !== oldEccentric || 
    newPause !== oldPause || 
    newConcentric !== oldConcentric;

  if (isTempoInputChanged) {
    debouncedFetchAndSetTempoPreview();
  }
}, { immediate: true }); // immediate: true to run on component mount

const handleSubmit = () => {
  // Recalculate singleRepDuration and totalSetDuration based on editableTempo
  const modifiedEccentric = editableTempo.value.eccentric;
  const modifiedPause = editableTempo.value.pause;
  const modifiedConcentric = editableTempo.value.concentric;

  // Perform basic validation to ensure numbers are positive
  // Note: Depending on algorithm, some phases might be 0, but not negative
  if (modifiedEccentric < 0) modifiedEccentric = 0;
  if (modifiedPause < 0) modifiedPause = 0;
  if (modifiedConcentric < 0) modifiedConcentric = 0;


  const modifiedSingleRepDuration = modifiedEccentric + modifiedPause + modifiedConcentric;
  const modifiedTotalSetDuration = modifiedSingleRepDuration * store.workoutInfo.reps;

  store.setCalculatedTempo({
    eccentric: modifiedEccentric,
    pause: modifiedPause,
    concentric: modifiedConcentric,
    singleRepDuration: modifiedSingleRepDuration,
    totalSetDuration: modifiedTotalSetDuration,
    analysisNote: tempoResult.value.analysisNote // Keep original analysisNote for now, or re-generate if needed
  });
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
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">운동 카테고리</label>
          <div class="flex flex-wrap gap-3">
            <label v-for="cat in categories" :key="cat.id" class="flex items-center space-x-2">
              <input type="radio" :value="cat.id" v-model="selectedCategory" class="form-radio text-blue-600">
              <span class="text-xs font-bold text-dim">{{ cat.label }}</span>
            </label>
          </div>

          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1 mt-4 block">운동 검색</label>
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="운동명으로 검색..."
            class="w-full bg-secondary border border-theme focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
          />

          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1 mt-4 block">{{ store.t.movementSelect }}</label>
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
            <div v-if="exercises.length === 0" class="col-span-2 text-center text-[10px] mono font-bold text-dim uppercase tracking-widest py-4">
              선택된 카테고리에 운동이 없습니다.
            </div>
          </div>
          <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1 mt-4 block">운동 목표</label>
          <div class="flex gap-3">
            <label class="flex items-center space-x-2">
              <input type="radio" value="HYPERTROPHY" v-model="selectedGoal" class="form-radio text-blue-600">
              <span class="text-xs font-bold text-dim">비대</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="radio" value="STRENGTH" v-model="selectedGoal" class="form-radio text-blue-600">
              <span class="text-xs font-bold text-dim">근력</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="radio" value="ENDURANCE" v-model="selectedGoal" class="form-radio text-blue-600">
              <span class="text-xs font-bold text-dim">지구력</span>
            </label>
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
             <div class="grid grid-cols-3 gap-4">
                <div>
                    <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">수축 (Eccentric)</label>
                    <input 
                        v-model.number="editableTempo.eccentric"
                        type="number" step="0.1"
                        class="w-full bg-secondary border border-theme focus:border-blue-500 px-3 py-2 rounded-sm outline-none transition-all text-sm font-bold"
                    />
                </div>
                <div>
                    <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">정지 (Pause)</label>
                    <input 
                        v-model.number="editableTempo.pause"
                        type="number" step="0.1"
                        class="w-full bg-secondary border border-theme focus:border-blue-500 px-3 py-2 rounded-sm outline-none transition-all text-sm font-bold"
                    />
                </div>
                <div>
                    <label class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">이완 (Concentric)</label>
                    <input 
                        v-model.number="editableTempo.concentric"
                        type="number" step="0.1"
                        class="w-full bg-secondary border border-theme focus:border-blue-500 px-3 py-2 rounded-sm outline-none transition-all text-sm font-bold"
                    />
                </div>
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