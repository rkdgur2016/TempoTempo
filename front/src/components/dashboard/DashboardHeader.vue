<script setup>
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import BaseButton from '../ui/BaseButton.vue'

const router = useRouter()
const store = useAppStore()

defineProps({
  userDisplayName: String,
  isProfileComplete: Boolean
})

defineEmits(['editProfile', 'startWorkout'])
</script>

<template>
  <div class="flex flex-col md:flex-row md:items-end justify-between gap-8 border-l-4 border-blue-500 pl-4 sm:pl-6">
    <div>
      <h1 class="text-4xl sm:text-5xl font-black italic tracking-tighter uppercase leading-none">{{ store.t.controlCenter }}</h1>
      <p class="text-[10px] text-dim font-bold uppercase mt-2 tracking-[0.3em] mono">
        Operative {{ userDisplayName }} // {{ store.t.statusLine }}: {{ isProfileComplete ? store.t.systemMappingComplete : store.t.bioMetricMappingPending }}
      </p>
    </div>
    <div class="flex flex-col sm:flex-row gap-4">
      <BaseButton 
        v-if="store.userInfo.grade == 1"
        variant="outline" 
        size="sm" 
        @click="router.push('/admin')" 
        class="border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white mono"
      >
        {{ store.t.adminCenter }}
      </BaseButton>
      <BaseButton variant="outline" size="sm" @click="$emit('editProfile')" class="mono">
        {{ store.t.updateBio }}
      </BaseButton>
      <BaseButton @click="$emit('startWorkout')" class="shadow-blue-600/20">
        <div class="flex items-center justify-between w-full gap-4">
          <span>{{ store.t.startWorkout }}</span>
          <div class="w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
        </div>
      </BaseButton>
    </div>
  </div>
</template>
