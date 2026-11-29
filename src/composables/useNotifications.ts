// src/composables/useNotifications.ts
import { onMounted, onUnmounted, ref, watch, getCurrentInstance } from 'vue'
import { toast } from 'vue3-toastify'
import { useAuthStore } from '~/stores/auth'
import { useApi } from './useApi'

export const useNotifications = () => {
  const ws = ref<WebSocket | null>(null)
  const authStore = useAuthStore()
  const api = useApi()

  const connectWebSocket = () => {
    // Only connect if the user is authenticated and we have their ID
    if (!authStore.user?.id) return

    const config = useRuntimeConfig()
    const apiBase = config.public.API_BASE_URL as string
    if (!apiBase) return

    // Derive the websocket base from the configured API base
    // (http:// -> ws://, https:// -> wss://). Never fall back to hardcoded hosts.
    let wsBase = apiBase.replace(/^http/, 'ws')
    if (!wsBase.startsWith('ws')) {
      wsBase = `ws://${wsBase}`
    }

    const wsUrl = `${wsBase.replace(/\/$/, '')}/ws/notifications?user_id=${authStore.user.id}`

    // Avoid creating multiple connections
    if (ws.value && ws.value.readyState === WebSocket.OPEN) return

    ws.value = new WebSocket(wsUrl)

    ws.value.onopen = () => {
      // connection established
    }

    ws.value.onmessage = (event) => {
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

    ws.value.onerror = () => {
      // connection errors are handled by onclose; no sensitive info logged
    }

    ws.value.onclose = () => {
      ws.value = null
    }
  }

  const disconnectWebSocket = () => {
    if (ws.value) {
      ws.value.close()
      ws.value = null
    }
  }

  // Only register lifecycle hooks when called inside a component's setup()
  if (getCurrentInstance()) {
    onMounted(() => {
      if (authStore.user?.id) {
        connectWebSocket()
      }
    })

    onUnmounted(() => {
      disconnectWebSocket()
    })
  }

  // Re-connect if user changes (e.g., login)
  watch(() => authStore.user?.id, (newId) => {
    if (newId) {
      connectWebSocket()
    } else {
      disconnectWebSocket()
    }
  })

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
