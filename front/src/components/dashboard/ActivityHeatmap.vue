<script setup>
import { useAppStore } from '../../stores/app'

const store = useAppStore()

defineEmits(['expand'])
</script>

<template>
  <div @click="$emit('expand', 'heatmap')" class="cursor-pointer space-y-6">
    <div class="flex items-center justify-between border-b border-theme pb-2">
      <h2 class="text-sm font-black italic uppercase tracking-widest">{{ store.t.trainingHeatmap }}</h2>
      <button class="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest">
        {{ store.t.expandActivity }}
      </button>
    </div>
    <div class="bg-secondary border border-theme p-4 sm:p-8 aspect-video rounded-lg flex flex-col items-center justify-center relative overflow-hidden group">
       <div class="grid grid-cols-7 gap-1 w-full h-full opacity-20 group-hover:opacity-40 transition-opacity">
          <div v-for="i in 49" :key="i" :class="['rounded-sm', Math.random() > 0.7 ? 'bg-blue-500' : 'bg-primary/5']" />
       </div>
       <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span class="text-[10px] font-black italic tracking-[0.3em] text-primary/50 uppercase">{{ store.t.syncPending }}</span>
          <div class="w-24 sm:w-32 h-[1px] bg-blue-500/30 mt-2" />
       </div>
    </div>
  </div>
</template>
