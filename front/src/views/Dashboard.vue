<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'
import StatCard from '../components/StatCard.vue'
import DashboardHeader from '../components/dashboard/DashboardHeader.vue'
import AnalyticsModal from '../components/dashboard/AnalyticsModal.vue'
import RecentSessions from '../components/dashboard/RecentSessions.vue'
import ActivityHeatmap from '../components/dashboard/ActivityHeatmap.vue'
import NutritionTips from '../components/dashboard/NutritionTips.vue'

const router = useRouter()
const store = useAppStore()

const activeDetail = ref(null)

const isPremiumUser = computed(() => {
  return store.userInfo?.subscribeState === 1
})

const handleExpand = (detailKey) => {
  activeDetail.value = detailKey
}

const startTraining = () => {
  if (store.isProfileComplete) {
    router.push('/workout-info')
  } else {
    router.push('/user-info')
  }
}

const mockRecentSessions = [
  { type: '벤치 프레스', date: '2024-05-20', reps: '10 x 3', status: '최적 템포' },
  { type: '스쿼트', date: '2024-05-18', reps: '8 x 4', status: '강도 상승' },
  { type: '데드리프트', date: '2024-05-15', reps: '5 x 5', status: '최적 템포' }
];

const recentSessionsData = ref([])
const volumeStats = ref({ weekly: '0', delta: 'INIT' })
const consistencyStats = ref({ value: '0', delta: 'INIT' })
const performanceStats = ref({ value: '0', delta: 'INIT' })

onMounted(async () => {
  if (store.loggedInEmail) {
    await fetchDashboardData()
  }
})

const fetchDashboardData = async () => {
  try {
    // 1. 최근 운동 기록 가져오기
    const historyRes = await fetch(`/api/workout/history?userId=${store.loggedInEmail}`)
    if (historyRes.ok) {
      const history = await historyRes.json()
      recentSessionsData.value = history.slice(0, 3).map(log => ({
        type: log.exercise,
        date: log.workoutDate ? log.workoutDate.split(' ')[0] : 'N/A',
        reps: `${log.weight}kg x ${log.reps}`,
        status: store.t.optimalTempo
      }))
    }

    // 2. 볼륨 통계 가져오기
    const volumeRes = await fetch(`/api/stats/volume?userId=${store.loggedInEmail}`)
    if (volumeRes.ok) {
      const stats = await volumeRes.json()
      if (stats && stats.data && stats.data.length > 0) {
          const lastVolume = stats.data[stats.data.length - 1];
          volumeStats.value.weekly = lastVolume.toLocaleString();
          // 볼륨 델타 로직 (임시: 양수면 UP, 음수면 DOWN)
          volumeStats.value.delta = stats.data.length > 1 && lastVolume > stats.data[stats.data.length-2] ? 'UP' : 'STABLE';
      }
    }

    // 3. 일관성 통계 가져오기
    const consistencyRes = await fetch(`/api/stats/consistency?userId=${store.loggedInEmail}`)
    if (consistencyRes.ok) {
      const stats = await consistencyRes.json()
      consistencyStats.value.value = stats.summaryValue || '0';
      consistencyStats.value.delta = stats.delta || 'STABLE';
    }

    // 4. 퍼포먼스 정확도 가져오기
    const accuracyRes = await fetch(`/api/stats/accuracy?userId=${store.loggedInEmail}`)
    if (accuracyRes.ok) {
      const stats = await accuracyRes.json()
      performanceStats.value.value = stats.summaryValue || '0';
      performanceStats.value.delta = stats.delta || 'STABLE';
    }
  } catch (error) {
    console.error('Dashboard data fetch failed:', error)
  }
}

const editProfile = () => {
  router.push('/user-info')
}

</script>

<template>
  <div class="w-full space-y-8 sm:space-y-12 animate-in fade-in duration-700 relative">
    <!-- Modal -->
        <AnalyticsModal
          v-if="activeDetail"
          :active-detail="activeDetail"
          :is-premium-user="isPremiumUser"
          @close="activeDetail = null"
        />
    
        <!-- Header Section -->
        <DashboardHeader
          :user-display-name="store.loggedInEmail.split('@')[0] || 'GUEST'"
          :is-profile-complete="store.isProfileComplete"
          @edit-profile="editProfile"
          @start-workout="startTraining"
        />
    
        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            :label="store.t.weeklyVolume" :value="volumeStats.weekly" unit="kg" :delta="volumeStats.delta" color="text-primary"
            @click="handleExpand('volume')" :t="store.t"
          />
          <StatCard
            :label="store.t.consistency" :value="consistencyStats.value" unit="%" :delta="consistencyStats.delta" color="text-blue-500"
            @click="handleExpand('consistency')" :t="store.t"
          />
          <StatCard
            :label="store.t.performanceIndex" :value="performanceStats.value" unit="acc" :delta="performanceStats.delta" color="text-primary"
            @click="handleExpand('power')" :t="store.t"
          />
        </div>
    
            <!-- Lower Section -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8 relative">
              <div v-if="isPremiumUser">
                <RecentSessions
                  :sessions="recentSessionsData"
                  @expand="handleExpand"
                />
              </div>
              <div v-else class="space-y-6 relative group">
                <div class="flex items-center justify-between border-b border-theme pb-2">
                  <h2 class="text-sm font-black italic uppercase tracking-widest">{{ store.t.recentSessions }}</h2>
                  <button class="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase mono tracking-widest">
                    {{ store.t.expand }}
                  </button>
                </div>
                <div class="relative overflow-hidden min-h-[200px] cursor-pointer bg-secondary border border-theme p-4 sm:p-8 rounded-lg" @click="handleExpand('history')">
                   <div class="absolute inset-0 z-10 bg-primary/20 flex items-center justify-center rounded-lg">
                     <span class="text-[10px] mono font-bold text-white uppercase tracking-widest">{{ store.t.unlockPremiumHistory }}</span>
                   </div>
                   <!-- Mock Preview Content (no blur) -->
                   <div class="relative w-full">
                    <div v-for="(log, i) in mockRecentSessions" :key="i" class="flex items-center justify-between p-2 bg-secondary/80 border border-theme rounded mb-2">
                        <div class="flex items-center gap-4">
                            <div class="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <div>
                                <div class="text-xs font-black italic uppercase tracking-wider text-primary">{{ log.type }}</div>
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
              </div>
              <div>
                <ActivityHeatmap
                  @expand="handleExpand"
                />
              </div>
              <div>
                <NutritionTips
                  @expand="handleExpand"
                />
              </div>
            </div>
          </div>
        </template>
