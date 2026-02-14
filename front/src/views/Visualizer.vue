<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'
import { useAppStore } from '../stores/app'
import { audioService } from '../services/audioService'

const router = useRouter()
const store = useAppStore()

const currentRep = ref(0)
const setCount = ref(1)
const currentPhase = ref('ready') // ready, eccentric, pause, concentric, finished
const phaseTimeLeft = ref(0)
const isActive = ref(false)
const isPaused = ref(false)
const isCountingDown = ref(false)
const countdown = ref(3)

const ballY = ref(20) // TOP_MARGIN
const scrollX = ref(0)

const timelineRef = ref(null)
const scrollTweenRef = ref(null)

const UNITS_PER_SECOND = 20
const GRAPH_HEIGHT = 300
const TOP_MARGIN = 20
const BOTTOM_Y = GRAPH_HEIGHT + TOP_MARGIN



const colors = computed(() => {
  if (isPaused.value || currentPhase.value === 'pause') {
    return { primary: '#eab308', text: 'text-yellow-500', glow: 'shadow-yellow-500/50' }
  }

  switch (currentPhase.value) {
    case 'eccentric':
      return { primary: '#ef4444', text: 'text-red-500', glow: 'shadow-red-500/50' }
    case 'concentric':
      return { primary: '#3b82f6', text: 'text-blue-500', glow: 'shadow-blue-500/50' }
    case 'finished':
      return { primary: store.theme === 'dark' ? '#ffffff' : '#000000', text: 'text-primary', glow: 'shadow-white/50' }
    default:
      return { primary: store.theme === 'dark' ? '#ffffff' : '#000000', text: 'text-primary', glow: 'shadow-white/20' }
  }
})

onMounted(() => {
  // console.log('Visualizer mounted. store.calculatedTempo:', store.calculatedTempo); // Removed for production
  if (!store.calculatedTempo || store.calculatedTempo.eccentric === undefined || store.calculatedTempo.pause === undefined || store.calculatedTempo.concentric === undefined) {
    // console.warn('store.calculatedTempo is incomplete or null/undefined on Visualizer mount.'); // Removed for production
    // Removed redirect here to allow further debugging and rendering attempts.
  }
});

const startExercise = async () => {
  audioService.init()
  isCountingDown.value = true
  countdown.value = 3
  
  const timer = setInterval(() => {
    if (countdown.value > 1) {
      audioService.playBeep(440, 0.1) // Short beep for 3, 2
      countdown.value--
    } else {
      clearInterval(timer)
      audioService.playBeep(880, 0.3) // Higher pitch for GO
      isCountingDown.value = false
      beginSession()
    }
  }, 1000)
  
  // Play first beep immediately
  audioService.playBeep(440, 0.1)
}

const beginSession = () => {
  isActive.value = true
  isPaused.value = false
  currentRep.value = 1

  if (!store.calculatedTempo || store.calculatedTempo.singleRepDuration === undefined || store.calculatedTempo.singleRepDuration <= 0) {
    // console.error('Calculated tempo is invalid for session start:', store.calculatedTempo); // Removed for production
    router.push('/workout-info'); // Redirect if invalid tempo data
    return;
  }

  const repWidth = store.calculatedTempo.singleRepDuration * UNITS_PER_SECOND
  const totalDuration = store.workoutInfo.reps * store.calculatedTempo.singleRepDuration

  scrollTweenRef.value = gsap.to({}, {
    duration: totalDuration,
    ease: "none",
    onUpdate: function () {
      scrollX.value = this.progress() * (store.workoutInfo.reps * repWidth)
    }
  })

  runRep(1)
}

const runRep = (repNum) => {
  if (!store.calculatedTempo) {
    // console.error('Calculated tempo is null during runRep. Redirecting.'); // Removed for production
    router.push('/workout-info');
    return;
  }
  const tl = gsap.timeline({
    onComplete: () => {
      if (repNum < store.workoutInfo.reps) {
        currentRep.value++
        runRep(repNum + 1)
      } else {
        currentPhase.value = 'finished'
        isActive.value = false
        if (scrollTweenRef.value) scrollTweenRef.value.kill()
      }
    }
  })

  timelineRef.value = tl
  const tempo = store.calculatedTempo

  tl.to({}, {
    duration: tempo.eccentric,
    ease: "none",
    onStart: () => {
      currentPhase.value = 'eccentric'
      audioService.playBeep(440)
    },
    onUpdate: function () {
      const p = this.progress()
      phaseTimeLeft.value = (1 - p) * tempo.eccentric
      ballY.value = TOP_MARGIN + (p * GRAPH_HEIGHT)
    }
  })

  tl.to({}, {
    duration: tempo.pause,
    ease: "none",
    onStart: () => {
      currentPhase.value = 'pause'
      audioService.playBeep(220)
    },
    onUpdate: function () {
      const p = this.progress()
      phaseTimeLeft.value = (1 - p) * tempo.pause
      ballY.value = BOTTOM_Y
    }
  })

  tl.to({}, {
    duration: tempo.concentric,
    ease: "none",
    onStart: () => {
      currentPhase.value = 'concentric'
      audioService.playBeep(880)
    },
    onUpdate: function () {
      const p = this.progress()
      phaseTimeLeft.value = (1 - p) * tempo.concentric
      ballY.value = BOTTOM_Y - (p * GRAPH_HEIGHT)
    }
  })
}

const togglePause = () => {
  if (!timelineRef.value || !scrollTweenRef.value) return
  if (isPaused.value) {
    timelineRef.value.resume()
    scrollTweenRef.value.resume()
    isPaused.value = false
  } else {
    timelineRef.value.pause()
    scrollTweenRef.value.pause()
    isPaused.value = true
  }
}

const handleStop = () => {
  if (timelineRef.value) timelineRef.value.kill()
  if (scrollTweenRef.value) scrollTweenRef.value.kill()
  router.push('/workout-info')
}

const restart = () => {
  setCount.value++
  currentPhase.value = 'ready'
  isActive.value = false
  isPaused.value = false
  currentRep.value = 0
  ballY.value = TOP_MARGIN
  scrollX.value = 0
}

const finishSession = async () => {
  try {
    if (!store.isGuest && store.userInfo.userId) { // Ensure userId is present
      const response = await fetch(`/api/workout/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: store.userInfo.userId, // Use userId from store.userInfo
          exercise: store.workoutInfo.exercise,
          weight: store.workoutInfo.weight,
          reps: store.workoutInfo.reps,
          setCount: setCount.value, // 현재 완료된 세션의 실제 세트 수 사용
          eccentric: store.calculatedTempo.eccentric,
          pause: store.calculatedTempo.pause,
          concentric: store.calculatedTempo.concentric,
          totalDuration: store.calculatedTempo.totalDuration
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to save workout')
      }
    }
    router.push('/dashboard')
  } catch (error) {
    // console.error('Save workout failed:', error) // Removed for production
    router.push('/dashboard')
  }
}

const pathData = computed(() => {
  // console.log('pathData computed - store.calculatedTempo:', store.calculatedTempo); // Removed for production
  if (!store.calculatedTempo || store.calculatedTempo.singleRepDuration === undefined || store.calculatedTempo.singleRepDuration <= 0) {
    // console.warn('pathData: calculatedTempo is invalid. Returning empty path.'); // Removed for production
    return "";
  }
  const tempo = store.calculatedTempo
  const reps = store.workoutInfo.reps
  const repWidth = tempo.singleRepDuration * UNITS_PER_SECOND
  let d = `M 0 ${TOP_MARGIN}`

  for (let i = 0; i < reps; i++) {
    const base = i * repWidth
    const eccX = base + (tempo.eccentric * UNITS_PER_SECOND)
    const pauseX = eccX + (tempo.pause * UNITS_PER_SECOND)
    const conX = (i + 1) * repWidth

    d += ` L ${eccX} ${BOTTOM_Y}`
    d += ` L ${pauseX} ${BOTTOM_Y}`
    d += ` L ${conX} ${TOP_MARGIN}`
  }
  return d
})

onUnmounted(() => {
  if (timelineRef.value) timelineRef.value.kill()
  if (scrollTweenRef.value) scrollTweenRef.value.kill()
})
</script>

<template>
  <div class="w-full flex flex-col items-center select-none gap-8 sm:py-12">
    <!-- Finished State -->
    <div v-if="currentPhase === 'finished'" class="w-full h-[70vh] flex flex-col items-center justify-center animate-in fade-in zoom-in duration-1000 px-4">
      <div class="relative text-center mb-4">
        <div class="absolute inset-0 bg-blue-500/20 blur-[80px] sm:blur-[120px] rounded-full animate-pulse" />
        <span class="text-6xl sm:text-9xl font-black italic tracking-tighter text-primary relative z-10 block">{{ store.t.success }}</span>
        <div class="h-1 w-full bg-blue-500 mt-4 animate-in slide-in-from-left duration-1000" />
      </div>

      <div class="mb-12 flex flex-col items-center">
        <span class="text-[10px] mono text-blue-400 font-bold tracking-[0.4em] uppercase mb-2">{{ store.t.setsCompleted.replace(' ', '_') }}</span>
        <span class="text-4xl font-black italic text-primary">{{ setCount }}</span>
      </div>

      <div class="flex flex-col sm:flex-row gap-6 w-full max-w-xl">
        <button @click="restart" class="flex-1 bg-blue-600 text-white py-6 rounded-full font-black italic tracking-widest hover:bg-blue-500 transition-all active:scale-95 uppercase text-lg shadow-2xl shadow-blue-600/10">
          {{ store.t.oneMoreSet }}
        </button>
        <button @click="finishSession" class="flex-1 border border-theme-strong text-primary py-6 rounded-full font-black italic tracking-widest hover:bg-secondary transition-all active:scale-95 uppercase text-lg">
          {{ store.t.backToSetting }}
        </button>
      </div>
    </div>

    <!-- Countdown State -->
    <div v-else-if="isCountingDown" class="fixed inset-0 z-50 flex items-center justify-center bg-secondary/90 backdrop-blur-sm">
      <div class="relative flex items-center justify-center">
        <div class="absolute inset-0 bg-blue-500/30 blur-[100px] rounded-full animate-pulse" />
        <span class="text-[12rem] sm:text-[16rem] font-black italic tracking-tighter text-primary">
          {{ countdown }}
        </span>
      </div>
    </div>

    <!-- Ready State -->
    <div v-else-if="!isActive" class="flex flex-col items-center gap-12 sm:mt-12">
      <button @click="startExercise" class="group relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center active:scale-95 transition-transform">
        <div class="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div class="w-full h-full rounded-full border border-theme bg-secondary flex flex-col items-center justify-center hover:border-blue-500 transition-colors">
          <span class="text-[10px] mono text-blue-500 font-bold tracking-[0.4em] mb-4 uppercase">System_Load_100%</span>
          <span class="text-6xl font-black italic tracking-tighter text-primary">START</span>
        </div>
      </button>
      <button @click="router.back()" class="group flex items-center gap-3 text-dim hover:text-primary transition-all mono text-[10px] font-bold uppercase tracking-[0.3em]">
        <div class="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong transition-colors">←</div>
        <span>{{ store.t.returnToParameters }}</span>
      </button>
    </div>

    <!-- Active State -->
    <div v-else class="w-full flex flex-col items-center animate-in fade-in duration-500 max-w-4xl px-4">
      <div class="w-full mb-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-y border-theme">
        <div class="flex flex-col items-center sm:items-start order-2 sm:order-1 sm:w-[220px]">
          <span class="text-[10px] mono text-dim font-bold tracking-[0.2em] uppercase">Phase</span>
          <span :class="['text-xl sm:text-2xl font-black italic tracking-tighter leading-none transition-colors duration-300 whitespace-nowrap', colors.text]">
            {{ isPaused ? store.t.paused : store.t[currentPhase === 'pause' ? 'hold' : (currentPhase === 'eccentric' ? 'descent' : 'ascent')] }}
          </span>
        </div>

        <div :class="['text-6xl sm:text-8xl font-black italic tracking-tighter tabular-nums leading-none order-1 sm:order-2 transition-colors duration-300 flex-1 text-center', isPaused || currentPhase === 'pause' ? 'text-yellow-500' : 'text-primary']">
          {{ phaseTimeLeft.toFixed(1) }}<span class="text-xl sm:text-2xl ml-1">s</span>
        </div>

        <div class="flex flex-col items-center sm:items-end order-3 sm:w-[220px]">
          <span class="text-[10px] mono text-dim font-bold tracking-[0.2em] uppercase">Progression</span>
          <span class="text-2xl sm:text-4xl font-black italic tracking-tighter text-primary leading-none">
            {{ currentRep }} <span class="text-dim text-xl mx-0.5 font-normal">/</span> {{ store.workoutInfo.reps }}
          </span>
        </div>
      </div>

      <!-- Graph -->
      <div class="w-full aspect-[21/11] relative bg-secondary rounded-[20px] sm:rounded-[40px] overflow-hidden border border-theme shadow-[0_40px_100px_rgba(0,0,0,0.1)]">
        <div 
          class="absolute inset-0 opacity-[0.05] pointer-events-none"
          :style="{
            backgroundImage: `linear-gradient(${store.theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px), linear-gradient(90deg, ${store.theme === 'dark' ? '#fff' : '#000'} 1px, transparent 1px)`,
            backgroundSize: `${UNITS_PER_SECOND}px 40px`
          }"
        />

        <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid meet" class="w-full h-full overflow-visible">
          <defs>
            <mask id="h-mask">
              <linearGradient id="h-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="black" />
                <stop offset="0.2" stop-color="white" />
                <stop offset="0.8" stop-color="white" />
                <stop offset="1" stop-color="black" />
              </linearGradient>
              <rect x="0" y="0" width="400" height="340" fill="url(#h-grad)" />
            </mask>
          </defs>

          <g mask="url(#h-mask)">
            <g :transform="`translate(${200 - scrollX}, 0)`">
              <path :d="pathData" fill="none" :stroke="store.theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'" stroke-width="1" stroke-dasharray="4 2" />
              <path :d="pathData" fill="none" :stroke="colors.primary" stroke-width="4" stroke-linecap="round" class="opacity-40 transition-colors duration-300" />
            </g>
          </g>

          <circle cx="200" :cy="ballY" r="8" :fill="colors.primary" :class="['transition-colors duration-300', colors.glow]" :style="{ filter: `drop-shadow(0 0 15px ${colors.primary})` }" />
        </svg>

        <div class="absolute bottom-6 left-0 right-0 flex justify-center gap-12 sm:gap-32 text-[9px] mono font-bold text-dim uppercase tracking-[0.2em] sm:tracking-[0.4em]">
          <span :class="currentPhase === 'eccentric' && !isPaused ? 'text-red-500' : ''">{{ store.t.descent.split(' ')[0] }}</span>
          <span :class="(currentPhase === 'pause' || isPaused) ? 'text-yellow-500' : ''">{{ store.t.hold.split(' ')[0] }}</span>
          <span :class="currentPhase === 'concentric' && !isPaused ? 'text-blue-500' : ''">{{ store.t.ascent.split(' ')[0] }}</span>
        </div>
      </div>

      <div class="mt-8 sm:mt-12 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full px-4 sm:w-auto">
        <button 
          @click="togglePause"
          :class="['w-full sm:w-auto px-10 py-4 border rounded-full text-[10px] mono font-bold transition-all tracking-[0.4em] uppercase', isPaused ? 'bg-yellow-500 text-black border-yellow-500' : 'border-theme text-primary hover:bg-secondary']"
        >
          {{ isPaused ? store.t.resume.replace(' ', '_') : store.t.pause.replace(' ', '_') }}
        </button>
        <button @click="handleStop" class="w-full sm:w-auto px-10 py-4 border border-red-500/20 rounded-full text-[10px] mono font-bold text-red-500 hover:bg-red-500 hover:text-white transition-all tracking-[0.4em] uppercase">
          {{ store.t.terminate }}
        </button>
      </div>
    </div>
  </div>
</template>
