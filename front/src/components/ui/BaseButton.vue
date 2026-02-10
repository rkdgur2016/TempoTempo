<script setup>
defineProps({
  variant: {
    type: String,
    default: 'primary' // primary, secondary, danger, outline, ghost
  },
  size: {
    type: String,
    default: 'md' // sm, md, lg
  },
  loading: Boolean,
  disabled: Boolean,
  type: {
    type: String,
    default: 'button'
  }
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'font-black italic tracking-widest uppercase transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3',
      // Variants
      variant === 'primary' ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-xl shadow-blue-600/10' : '',
      variant === 'secondary' ? 'bg-secondary border border-theme text-dim hover:text-primary' : '',
      variant === 'danger' ? 'border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white' : '',
      variant === 'outline' ? 'border border-theme text-dim hover:text-primary' : '',
      variant === 'ghost' ? 'text-dim hover:text-primary mono text-[9px]' : '',
      // Sizes
      size === 'sm' ? 'px-4 py-2 text-[10px]' : '',
      size === 'md' ? 'px-8 py-4 text-sm' : '',
      size === 'lg' ? 'px-10 py-6 text-lg' : ''
    ]"
  >
    <slot v-if="!loading" />
    <span v-else class="animate-pulse">LOADING...</span>
  </button>
</template>
