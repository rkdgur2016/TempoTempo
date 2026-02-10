<script setup>
import { onMounted } from 'vue'
import { useAppStore } from './stores/app'
import Layout from './components/Layout.vue'

const store = useAppStore()

onMounted(() => {
  // 테마 초기화
  store.setTheme(store.theme)
  store.isLoaded = true
})
</script>

<template>
  <Layout v-if="store.isLoaded">
    <RouterView />
  </Layout>
  <div v-else class="min-h-screen bg-black flex items-center justify-center">
    <div class="text-white mono animate-pulse">SYSTEM_LOADING...</div>
  </div>
</template>

<style>
/* 전역 스타일은 style.css에서 관리 */
</style>
