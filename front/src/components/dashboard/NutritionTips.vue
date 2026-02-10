<script setup>
import { ref } from 'vue'
import { useAppStore } from '../../stores/app'

defineEmits(['expand'])

const store = useAppStore()

const NUTRITION_THUMBNAIL_TEXT = store.t.nutritionInsights;
const NUTRITION_UNLOCK_TEXT = store.t.unlockNutritionInsights;

const mockNutritionData = {
  recommendationText: '일일 영양 권장 사항 미리보기', // Preview text
  adjustedCalories: 2500,
  proteinGrams: 150,
  carbGrams: 250,
  fatGrams: 70
};
</script>

<template>
    <div @click="$emit('expand', 'nutrition')" class="cursor-pointer space-y-6">
      <div class="flex items-center justify-between border-b border-theme pb-2">
        <h2 class="text-sm font-black italic uppercase tracking-widest">{{ store.t.nutritionTips }}</h2>
        <button class="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest">
            {{ store.t.expand }}
        </button>
      </div>
      <div class="relative overflow-hidden group min-h-[200px] bg-secondary border border-theme p-4 sm:p-8 rounded-lg">
        <!-- Content for Premium Users -->
        <div v-if="store.userInfo && store.userInfo.subscribeState === '1'" class="flex flex-col items-center justify-center text-center">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500 mb-2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M12 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"></path><path d="M12 11V3"></path>
            </svg>
            <span class="text-[10px] mono font-bold text-primary uppercase tracking-widest">{{ NUTRITION_THUMBNAIL_TEXT }}</span>
        </div>
        <!-- Clear Preview for Non-Premium Users -->
        <div v-else class="relative w-full h-full flex flex-col justify-center text-left">
            <div class="absolute inset-0 z-10 bg-primary/60 flex items-center justify-center rounded-lg"> <!-- Overlay for CTA -->
                <span class="text-[10px] mono font-bold text-white uppercase tracking-widest">{{ NUTRITION_UNLOCK_TEXT }}</span>
            </div>
            <div class="relative w-full space-y-4"> <!-- Mock Preview Content -->
                <p class="text-sm sm:text-base font-black italic tracking-tighter text-blue-400 leading-tight">
                    {{ mockNutritionData.recommendationText }}
                </p>
                
                <div class="grid grid-cols-2 gap-x-4 gap-y-2">
                    <div class="flex flex-col">
                        <span class="text-[9px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.totalCalories }}</span>
                        <span class="text-xl sm:text-2xl font-black italic tracking-tighter text-primary leading-tight">{{ Math.round(mockNutritionData.adjustedCalories) }} <span class="text-sm text-dim">kcal</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[9px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.protein }}</span>
                        <span class="text-xl sm:text-2xl font-black italic tracking-tighter text-blue-500 leading-tight">{{ Math.round(mockNutritionData.proteinGrams) }} <span class="text-sm text-dim">g</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[9px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.carbohydrates }}</span>
                        <span class="text-xl sm:text-2xl font-black italic tracking-tighter text-green-500 leading-tight">{{ Math.round(mockNutritionData.carbGrams) }} <span class="text-sm text-dim">g</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[9px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.fat }}</span>
                        <span class="text-xl sm:text-2xl font-black italic tracking-tighter text-yellow-500 leading-tight">{{ Math.round(mockNutritionData.fatGrams) }} <span class="text-sm text-dim">g</span></span>
                    </div>
                </div>

                <p class="text-[8px] mono text-dim leading-relaxed uppercase mt-4 border-t border-theme pt-2">
                    {{ store.t.disclaimerPreview }}
                </p>
            </div>
        </div>
      </div>
    </div>
</template>

<style scoped>
/* Add any specific styles for this component here */
</style>
