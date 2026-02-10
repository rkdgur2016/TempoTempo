<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  value: String,
  unit: String,
  delta: String,
  color: {
    type: String,
    default: 'text-primary'
  },
  t: Object
})

defineEmits(['click'])

const deltaColor = computed(() => {
  if (props.delta?.includes('+') || props.delta === 'UP') return 'text-blue-500'
  if (props.delta?.includes('-') || props.delta === 'DOWN') return 'text-red-500'
  return 'text-dim'
})
</script>

<template>
  <div 
    @click="$emit('click')"
    class="group relative bg-secondary border border-theme p-6 sm:p-8 rounded-xl sm:rounded-2xl transition-all duration-500 hover:border-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/5 cursor-pointer overflow-hidden"
  >
    <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full translate-x-16 -translate-y-16 group-hover:bg-blue-500/10 transition-colors" />
    
    <div class="relative z-10 space-y-4">
      <div class="flex items-center justify-between">
        <span class="text-[10px] mono font-bold text-dim uppercase tracking-[0.3em] group-hover:text-blue-500 transition-colors">{{ label }}</span>
        <div class="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-pulse" />
      </div>

      <div class="flex items-baseline gap-2">
        <h3 :class="['text-3xl sm:text-4xl font-black italic tracking-tighter leading-none', color]">{{ value }}</h3>
        <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ unit }}</span>
      </div>

      <div class="flex items-center justify-between pt-2">
        <div :class="['text-[10px] mono font-black uppercase tracking-widest', deltaColor]">
          {{ delta }}
        </div>
        <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 transform duration-500">
          <span class="text-[9px] mono font-bold text-blue-500 uppercase">{{ t.expand }}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" class="text-blue-500">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.group::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #3b82f6, transparent);
  transform: scaleX(0);
  transition: transform 0.5s ease;
}

.group:hover::after {
  transform: scaleX(1);
}
</style>
