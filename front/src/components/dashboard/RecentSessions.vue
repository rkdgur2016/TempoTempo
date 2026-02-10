<script setup>
import { useAppStore } from '../../stores/app'

const store = useAppStore()

defineProps({
  sessions: {
    type: Array,
    required: true
  }
})

defineEmits(['viewAll'])
</script>

<template>
  <div @click="$emit('expand', 'history')" class="cursor-pointer space-y-6">
    <div class="flex items-center justify-between border-b border-theme pb-2">
      <h2 class="text-sm font-black italic uppercase tracking-widest">{{ store.t.recentSessions }}</h2>
      <button class="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest">
        {{ store.t.viewAllLogs }}
      </button>
    </div>
    <div class="space-y-3">
      <div v-for="(log, i) in sessions" :key="i" class="flex items-center justify-between p-4 bg-secondary border border-theme hover:bg-theme transition-colors rounded">
        <div class="flex items-center gap-4">
          <div class="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
          <div>
            <div class="text-xs font-black italic uppercase tracking-wider">{{ log.type }}</div>
            <div class="text-[9px] font-bold text-dim mono">{{ log.date }}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="text-[10px] font-bold text-primary mono">{{ log.reps }}</div>
          <div class="text-[9px] font-bold text-blue-500 uppercase">{{ log.status }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
