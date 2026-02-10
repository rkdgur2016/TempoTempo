<script setup>
import { useAppStore } from '../../stores/app'

const store = useAppStore()

defineProps({
  isPaused: Boolean,
  currentPhase: String,
  phaseTimeLeft: Number,
  currentRep: Number,
  totalReps: Number,
  colors: Object
})
</script>

<template>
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
        {{ currentRep }} <span class="text-dim text-xl mx-0.5 font-normal">/</span> {{ totalReps }}
      </span>
    </div>
  </div>
</template>
