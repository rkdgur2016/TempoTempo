<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/app'
import BaseButton from '../ui/BaseButton.vue'

const store = useAppStore()
const router = useRouter()

const props = defineProps({
  activeDetail: String,
  isPremiumUser: Boolean
})

const emit = defineEmits(['close'])

const selectedMonth = ref('5월') // Default for history
const chartData = ref(null)
const historyData = ref(null)
const nutritionRecommendations = ref(null)
const isLoading = ref(false)
const errorMessage = ref(null)


const NUTRITION_DISCLAIMER = "This nutritional advice is generated based on scientific principles and user-provided data. It is for informational purposes only and not a substitute for professional medical or dietary advice. Consult with a healthcare professional before making any significant dietary changes.";


// Static content definitions (moved from Dashboard.vue)
const staticChartContent = {
  volume: {
    title: store.t.volumeTitle,
    desc: store.t.volumeDesc,
    data: [12000, 15000, 8000, 19000, 22000, 14000, 18000, 16000, 21000, 25000, 19000, 23000],
    labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(v => `${v}${store.t.monthLabel}`)
  },
  consistency: {
    title: store.t.consistencyTitle,
    desc: store.t.consistencyDesc,
    data: [98, 95, 100, 92, 99, 88, 94],
    labels: [store.t.squat, store.t.bench, store.t.dead, store.t.row, store.t.press, store.t.curl, store.t.pullup]
  },
  power: {
    title: store.t.powerTitle,
    desc: store.t.powerDesc,
    data: [1.1, 1.15, 1.12, 1.18, 1.25, 1.30, 1.35, 1.42],
    labels: ['23-Q1', '23-Q2', '23-Q3', '23-Q4', '24-Q1', '24-Q2', '24-Q3', store.t.now]
  }
}

const staticHistoryLogs = [
  {
    date: '2024-05-18',
    month: `5${store.t.monthLabel}`,
    logs: [
      { id: '82C', type: store.t.squat, time: store.t.morning + ' 08:30', stats: '100kg x 12' },
      { id: '82B', type: store.t.bench, time: store.t.morning + ' 08:45', stats: '80kg x 10' }
    ]
  },
  {
    date: '2024-05-17',
    month: `5${store.t.monthLabel}`,
    logs: [
      { id: '81F', type: store.t.dead, time: store.t.morning + ' 09:12', stats: '140kg x 5' },
      { id: '81E', type: store.t.row, time: store.t.morning + ' 09:35', stats: '70kg x 12' },
      { id: '81D', type: store.t.press, time: store.t.morning + ' 09:50', stats: '50kg x 8' }
    ]
  }
]

const premiumFeatures = ['volume', 'consistency', 'power', 'heatmap', 'nutrition'];

const isPremiumContent = computed(() => premiumFeatures.includes(props.activeDetail));

const fetchContent = async (detail) => {
  isLoading.value = true
  errorMessage.value = null
  chartData.value = null
  historyData.value = null
  nutritionRecommendations.value = null

  if (isPremiumContent.value && !props.isPremiumUser) {
    isLoading.value = false;
    // Special handling for premium required, will be rendered by template
    return;
  }

  try {
    if (detail === 'volume') {
        const response = await fetch(`/api/stats/volume?userId=${store.loggedInEmail}`)
        if (response.ok) {
            const data = await response.json()
            chartData.value = { 
                title: store.t.volumeTitle,
                desc: store.t.volumeDesc,
                labels: data.labels,
                data: data.data
            };
        }
    } else if (detail === 'consistency') {
        const response = await fetch(`/api/stats/consistency?userId=${store.loggedInEmail}`)
        if (response.ok) {
            const data = await response.json()
            chartData.value = { 
                title: store.t.consistencyTitle,
                desc: store.t.consistencyDesc,
                labels: data.labels,
                data: data.data
            };
        }
    } else if (detail === 'power') {
        const response = await fetch(`/api/stats/accuracy?userId=${store.loggedInEmail}`)
        if (response.ok) {
            const data = await response.json()
            chartData.value = { 
                title: store.t.powerTitle,
                desc: store.t.powerDesc,
                labels: data.labels,
                data: data.data
            };
        }
    } else if (detail === 'heatmap') {
        const response = await fetch(`/api/stats/heatmap?userId=${store.loggedInEmail}`)
        if (response.ok) {
            const data = await response.json()
            // 히트맵 데이터 처리 (백엔드 데이터 구조에 맞게)
            chartData.value = { 
                title: store.t.heatmapTitle,
                desc: store.t.heatmapDesc,
                rawData: data
            };
        }
    } else if (detail === 'history') {
        const response = await fetch(`/api/workout/history?userId=${store.loggedInEmail}`)
        if (response.ok) {
            const history = await response.json()
            // 백엔드 WorkoutDTO 배열을 HistoryLogs 형식으로 변환
            historyData.value = history.reduce((acc, log) => {
              const date = log.workoutDate ? log.workoutDate.split(' ')[0] : 'N/A';
              const month = date !== 'N/A' ? `${parseInt(date.split('-')[1])}${store.t.monthLabel}` : 'N/A';
              
              let group = acc.find(g => g.date === date);
              if (!group) {
                group = { date, month, logs: [] };
                acc.push(group);
              }
              
              group.logs.push({
                id: log.recordId || 'LOG',
                type: log.exercise,
                time: log.workoutDate ? log.workoutDate.split(' ')[1].substring(0, 5) : '00:00',
                stats: `${log.weight}kg x ${log.reps}`
              });
              return acc;
            }, []);
        }
    } else if (detail === 'nutrition') {
        const response = await fetch(`/api/nutrition/tips`, {
            headers: { 'Content-Type': 'application/json' }
        })
        if (response.ok) {
            nutritionRecommendations.value = await response.json()
        } else {
            errorMessage.value = store.t.networkSyncFailed // Or more specific for nutrition
        }
    }
  } catch (e) {
    errorMessage.value = store.t.connectionFailed
  } finally {
    isLoading.value = false
  }
}

watch(() => props.activeDetail, (newVal) => {
  if (newVal) {
    fetchContent(newVal)
    // 현재 월을 한글 표기법에 맞춰 자동 선택 (예: '2월')
    selectedMonth.value = `${new Date().getMonth() + 1}${store.t.monthLabel}`
  }
}, { immediate: true })

const filteredHistory = computed(() => {
    if (!historyData.value) return [];
    return historyData.value.filter(group => group.month === selectedMonth.value)
});

const activeTitle = computed(() => {
    if (props.activeDetail === 'history') return store.t.historyTitle;
    if (props.activeDetail === 'heatmap') return store.t.heatmapTitle;
    if (props.activeDetail === 'nutrition') return store.t.nutritionTips;
    return chartData.value?.title;
})

const activeDesc = computed(() => {
    if (props.activeDetail === 'history') return store.t.historyDesc;
    if (props.activeDetail === 'heatmap') return store.t.heatmapDesc;
    if (props.activeDetail === 'nutrition') return NUTRITION_DISCLAIMER;
    return chartData.value?.desc;
})

const handleUpgrade = () => {
  router.push('/upgrade');
}
</script>

<template>
  <Teleport to="body">
    <div v-if="activeDetail" class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div class="h-full w-full max-w-4xl bg-secondary border border-theme rounded-2xl sm:rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl flex flex-col">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600" />
        
        <button @click="$emit('close')" class="absolute top-4 right-4 sm:top-10 sm:right-10 z-[110] group flex items-center gap-2 text-dim hover:text-primary transition-colors mono text-[10px] font-bold uppercase tracking-widest">
          <span class="hidden sm:inline-block opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{{ store.t.exitAnalytics }}</span>
          <div class="w-8 h-8 flex items-center justify-center rounded-full border border-theme group-hover:border-theme-strong bg-secondary/80 backdrop-blur-sm">✕</div>
        </button>

        <div class="mb-12 pr-10 sm:pr-0">
          <h2 class="text-2xl sm:text-3xl font-black italic uppercase tracking-tighter text-primary leading-tight">{{ activeTitle }}</h2>
          <p class="text-[11px] text-dim font-bold uppercase mono tracking-[0.2em] mt-3">{{ activeDesc }}</p>
        </div>

        <!-- Premium Required Overlay -->
        <div v-if="isPremiumContent && !isPremiumUser" class="absolute inset-0 z-20 bg-primary/60 backdrop-blur-md rounded-2xl sm:rounded-3xl flex items-center justify-center border border-blue-500/20">
             <div class="bg-secondary border border-blue-500/30 p-8 rounded-xl flex flex-col items-center gap-4 text-center">
                <div class="w-12 h-12 rounded-full border border-blue-500/50 flex items-center justify-center text-blue-500 text-xl font-black">!</div>
                <h3 class="text-primary font-black italic tracking-widest text-sm mb-1 uppercase">{{ store.t.analyticsUpgradeReq }}</h3>
                <p class="text-[10px] text-dim font-bold uppercase mono tracking-widest">{{ store.t.premiumRequired }}</p>
                <BaseButton @click="handleUpgrade" size="sm">{{ store.t.upgradeProtocol }}</BaseButton>
             </div>
        </div>

        <!-- Content based on activeDetail -->
        <div v-else-if="isLoading" class="flex-1 flex items-center justify-center">
            <p class="text-dim text-center">{{ store.t.processing }}</p>
        </div>
        <div v-else-if="errorMessage" class="flex-1 flex items-center justify-center">
            <p class="text-red-500 text-center">{{ errorMessage }}</p>
        </div>
        <div v-else-if="['volume', 'consistency', 'power'].includes(activeDetail)" class="flex-1 overflow-y-auto custom-scrollbar pr-2 relative">
          <!-- Chart Simulation -->
          <div v-if="chartData" class="hidden md:flex aspect-[3/1] max-h-[40vh] items-end gap-3 px-4">
            <div v-for="(val, i) in chartData.data" :key="i" class="flex-1 flex flex-col items-center gap-4 group">
              <div 
                class="w-full bg-blue-500/10 rounded-t-sm relative transition-all duration-500 hover:bg-blue-500/40"
                :style="{ height: chartData.data.length > 0 ? (val / Math.max(...chartData.data, 1) * 100) + '%' : '0%' }"
              >
                <div class="absolute -top-10 left-1/2 -translate-x-1/2 text-[10px] mono font-bold text-blue-400 opacity-0 group-hover:opacity-100 transition-all transform group-hover:-translate-y-1">
                  {{ val }}{{ ['consistency', 'power'].includes(activeDetail) ? '%' : '' }}
                </div>
                <div class="absolute inset-x-0 bottom-0 h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
              </div>
              <span class="text-[9px] mono font-bold text-dim uppercase group-hover:text-blue-500 transition-colors">{{ chartData.labels[i] }}</span>
            </div>
          </div>
        </div>

        <!-- History Content -->
        <div v-else-if="activeDetail === 'history'" class="flex-1 flex flex-col overflow-hidden">
          <div class="flex gap-2 overflow-x-auto pb-6 mb-4 custom-scrollbar shrink-0 no-scrollbar">
            <button 
              v-for="m in Array.from({length: 12}, (_, i) => `${i+1}${store.t.monthLabel}`)" 
              :key="m"
              @click="selectedMonth = m"
              :class="['px-4 py-2 rounded-full border mono text-[10px] font-bold tracking-widest transition-all shrink-0', selectedMonth === m ? 'bg-blue-600 border-blue-600 text-white' : 'border-theme text-dim hover:border-theme-strong hover:text-primary']"
            >
              {{ m }}
            </button>
          </div>
          <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-10 pb-10">
            <div v-for="(group, idx) in filteredHistory" :key="idx" class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="h-[1px] flex-1 bg-theme" />
                <span class="text-[10px] mono font-bold text-blue-500/60 uppercase tracking-[0.3em]">{{ group.date }}</span>
                <div class="h-[1px] w-8 bg-theme" />
              </div>
              <div class="space-y-3">
                <div v-for="(log, i) in group.logs" :key="i" class="group flex justify-between items-center p-5 bg-primary/5 border border-theme hover:border-blue-500/30 rounded-xl transition-all">
                  <div class="flex items-center gap-6">
                    <span class="text-[9px] mono font-bold text-dim">#{{ log.id }}</span>
                    <div>
                      <div class="text-xs font-black italic uppercase text-primary tracking-widest">{{ log.type }} // {{ store.t.completed }}</div>
                      <div class="text-[9px] mono text-dim mt-0.5">{{ log.time }} // BIO_CALIBRATED</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-12 text-right">
                    <div>
                      <div class="text-[10px] font-bold text-primary mono">{{ log.stats }}</div>
                      <div class="text-[8px] font-bold text-blue-500 uppercase tracking-widest">TUT_SYNCED</div>
                    </div>
                    <div class="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                  </div>
                </div>
              </div>
            </div>
            <div v-if="filteredHistory.length === 0" class="h-40 flex flex-col items-center justify-center border border-theme rounded-2xl bg-primary/5">
              <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ selectedMonth }}{{ store.t.noHistory }}</span>
            </div>
          </div>
        </div>

        <!-- Heatmap Content -->
        <div v-else-if="activeDetail === 'heatmap'" class="flex-1 flex flex-col gap-8 overflow-hidden">
          <div class="overflow-x-auto pb-4 custom-scrollbar">
            <div class="grid grid-cols-[repeat(52,minmax(12px,1fr))] gap-1 md:gap-1.5 min-w-[700px] md:min-w-0">
              <div 
                v-for="i in 52 * 7" :key="i"
                class="aspect-square rounded-[1px] md:rounded-[2px] transition-all duration-300 relative group cursor-crosshair"
                :class="Math.random() > 0.9 ? 'bg-blue-400' : Math.random() > 0.7 ? 'bg-blue-600' : Math.random() > 0.4 ? 'bg-blue-900/40' : 'bg-primary/10'"
              />
            </div>
          </div>
          <div class="flex justify-between items-center text-[9px] mono font-bold text-dim uppercase tracking-widest border-t border-theme pt-6 shrink-0">
             <div class="flex items-center gap-4">
                <span>{{ store.t.lowIntensity }}</span>
                <div class="flex gap-1.5">
                  <div class="w-2.5 h-2.5 bg-primary/10 rounded-[1px]" />
                  <div class="w-2.5 h-2.5 bg-blue-900/40 rounded-[1px]" />
                  <div class="w-2.5 h-2.5 bg-blue-600 rounded-[1px]" />
                  <div class="w-2.5 h-2.5 bg-blue-400 rounded-[1px]" />
                </div>
                <span>{{ store.t.highIntensity }}</span>
             </div>
             <span>{{ store.t.syncRatio }}: 94.2% ({{ store.t.operational }})</span>
          </div>
        </div>

        <!-- Nutrition Content -->
        <div v-else-if="activeDetail === 'nutrition'" class="flex-1 overflow-y-auto custom-scrollbar pr-2 relative space-y-6">
            <div v-if="nutritionRecommendations" class="space-y-6">
                <p class="text-xl sm:text-2xl font-black italic tracking-tighter text-blue-400 leading-tight">
                    {{ nutritionRecommendations.recommendationText }}
                </p>
                
                <div class="grid grid-cols-2 gap-4 sm:gap-6 border-y border-theme py-6">
                    <div class="flex flex-col">
                        <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.totalCalories }}</span>
                        <span class="text-2xl sm:text-3xl font-black italic tracking-tighter text-primary leading-tight">{{ Math.round(nutritionRecommendations.adjustedCalories) }} <span class="text-base text-dim">kcal</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.protein }}</span>
                        <span class="text-2xl sm:text-3xl font-black italic tracking-tighter text-blue-500 leading-tight">{{ Math.round(nutritionRecommendations.proteinGrams) }} <span class="text-base text-dim">g</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.carbohydrates }}</span>
                        <span class="text-2xl sm:text-3xl font-black italic tracking-tighter text-green-500 leading-tight">{{ Math.round(nutritionRecommendations.carbGrams) }} <span class="text-base text-dim">g</span></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.fat }}</span>
                        <span class="text-2xl sm:text-3xl font-black italic tracking-tighter text-yellow-500 leading-tight">{{ Math.round(nutritionRecommendations.fatGrams) }} <span class="text-base text-dim">g</span></span>
                    </div>
                </div>

                <p class="text-xs text-dim leading-relaxed mono font-bold italic border-t border-theme pt-6">
                    {{ nutritionRecommendations.disclaimer || NUTRITION_DISCLAIMER }}
                </p>
            </div>
            <div v-else class="h-40 flex flex-col items-center justify-center border border-theme rounded-2xl bg-primary/5">
                <span class="text-[10px] mono font-bold text-dim uppercase tracking-widest">{{ store.t.noNutritionData }}</span>
            </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
