<script setup>
defineProps({
  modelValue: [String, Number],
  label: String,
  type: {
    type: String,
    default: 'text'
  },
  placeholder: String,
  error: String,
  mono: Boolean,
  autofocus: Boolean
})

defineEmits(['update:modelValue'])
</script>

<template>
  <div class="space-y-2">
    <label v-if="label" class="text-[10px] mono font-bold text-dim uppercase tracking-widest pl-1">{{ label }}</label>
    <div class="relative group">
      <input
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        :type="type"
        :autofocus="autofocus"
        class="w-full bg-secondary border border-theme hover:border-theme-strong focus:border-blue-500 px-6 py-4 rounded-sm outline-none transition-all text-sm font-bold placeholder:text-dim/30"
        :class="{ 'mono': mono, 'border-red-500/50': error }"
        :placeholder="placeholder"
      />
      <div v-if="error" class="absolute -bottom-6 left-1 text-[8px] mono font-bold text-red-500 uppercase animate-in fade-in slide-in-from-top-1">
        {{ error }}
      </div>
    </div>
  </div>
</template>
