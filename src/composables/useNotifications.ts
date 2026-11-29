// src/composables/useNotifications.ts
import { onMounted, onUnmounted, ref, watch, getCurrentInstance } from 'vue'
import { toast } from 'vue3-toastify'
import { useAuthStore } from '~/stores/auth'
import { useApi } from './useApi'

const MAX_RETRIES = 3
let sharedWs: WebSocket | null = null
let sharedToken: string | null = null
let retryCount = 0
let retryTimer: ReturnType<typeof setTimeout> | null = null
let manuallyClosed = false
let watcherRegistered = false

export const useNotifications = () => {
  const ws = ref<WebSocket | null>(sharedWs)
  const authStore = useAuthStore()
  const api = useApi()

  const clearRetryTimer = () => {
    if (retryTimer) {
      clearTimeout(retryTimer)
      retryTimer = null
    }
  }

  const connectWebSocket = () => {
    if (!import.meta.client) return
    const accessToken = authStore.token
    if (!accessToken) return // Don't connect unauthenticated

    // Prevent duplicate connections per tab/session
    if (
      sharedWs &&
      sharedToken === accessToken &&
      (sharedWs.readyState === WebSocket.OPEN || sharedWs.readyState === WebSocket.CONNECTING)
    ) {
      ws.value = sharedWs
      return
    }

    const config = useRuntimeConfig()
    const apiBase = (config.public.API_BASE_URL || config.public.NUXT_API_URL) as string
    if (!apiBase) return

    // Derive the websocket base from the configured API base
    // (http:// -> ws://, https:// -> wss://). Never fall back to hardcoded hosts.
    let wsBase = apiBase.replace(/^http/, 'ws')
    if (!wsBase.startsWith('ws')) {
      wsBase = `ws://${wsBase}`
    }

    const cleanWsBase = wsBase.replace(/\/+$/, '').replace(/\/api$/, '')
    const wsUrl = `${cleanWsBase}/ws/notifications?token=${encodeURIComponent(accessToken)}`

    if (sharedWs && sharedToken !== accessToken) {
      manuallyClosed = true
      sharedWs.close()
      sharedWs = null
    }

    manuallyClosed = false
    clearRetryTimer()
    sharedToken = accessToken
    sharedWs = new WebSocket(wsUrl)
    ws.value = sharedWs

    sharedWs.onopen = () => {
      retryCount = 0
    }

    sharedWs.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case 'INVOICE_GENERATED':
            toast.success(`Invoice #${data.invoice_id || ''} is ready for download!`)
            break
          case 'ORDER_DELIVERED':
            toast.success(`Order #${data.order_id || ''} has been delivered! 🎉`)
            break
          case 'ORDER_SHIPPED':
            toast.info(`Order #${data.order_id || ''} has been shipped! 🚚`)
            break
          case 'PAYMENT_FAILED':
            toast.error(`Payment failed for Order #${data.order_id || ''}.`)
            break
          default:
            break
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err)
      }
    }

    sharedWs.onerror = () => {
      sharedWs?.close()
    }

    sharedWs.onclose = (event) => {
      sharedWs = null
      ws.value = null
      // 1008 = Unauthorized; stop retrying on auth failure, manual close, or handshake 404 cap
      if (manuallyClosed || !authStore.token || event.code === 1008 || retryCount >= MAX_RETRIES) {
        return
      }
      retryCount += 1
      clearRetryTimer()
      retryTimer = setTimeout(() => connectWebSocket(), 3000 * retryCount)
    }
  }

  const disconnectWebSocket = () => {
    manuallyClosed = true
    clearRetryTimer()
    retryCount = 0
    sharedToken = null
    if (sharedWs) {
      sharedWs.close()
      sharedWs = null
      ws.value = null
    }
  }

  // Register lifecycle / token watcher once per tab so Topbar + app.vue share one socket
  if (import.meta.client && getCurrentInstance() && !watcherRegistered) {
    watcherRegistered = true
    onMounted(() => {
      if (authStore.token) {
        connectWebSocket()
      }
    })

    watch(() => authStore.token, (newToken) => {
      if (newToken) {
        retryCount = 0
        connectWebSocket()
      } else {
        disconnectWebSocket()
      }
    })
  }

  return {
    connectWebSocket,
    disconnectWebSocket,
    async getNotifications(params?: any) {
      return await api('/api/notifications', { method: 'GET', query: params })
    },
    async getUnreadCount() {
      return await api('/api/notifications/unread-count', { method: 'GET', silent: true })
    },
    async markAsRead(id: string | number) {
      return await api(`/api/notifications/${id}/read`, { method: 'POST' })
    },
    async markAllRead() {
      return await api('/api/notifications/read-all', { method: 'POST' })
    }
  }
}
