<template>
  <div class="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
    <v-progress-circular indeterminate color="primary" size="48" width="3" />
    <p class="mt-4 text-sm font-bold text-text">Redirecting to Live Order Transit Map...</p>
    <p class="mt-1 text-xs text-text opacity-60">Order #{{ orderId }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const orderId = computed(() => route.params.order_id || '')

onMounted(() => {
  if (orderId.value) {
    router.replace(`/orders/${orderId.value}/track`)
  } else {
    router.replace('/user?tab=orders')
  }
})
</script>
