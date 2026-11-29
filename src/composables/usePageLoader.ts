// src/composables/usePageLoader.ts
import { computed } from 'vue'

export const usePageLoader = () => {
  const nuxtApp = useNuxtApp()
  const pendingByRoute = useState<Record<string, number>>('global_page_api_pending', () => ({}))
  const routeLoading = useState<boolean>('global_page_route_loading', () => false)

  const currentRoutePath = computed(() => nuxtApp.$router?.currentRoute?.value?.path || '/')

  const activeRequestCount = computed(() => pendingByRoute.value[currentRoutePath.value] || 0)

  const isPageLoading = computed(() => routeLoading.value || activeRequestCount.value > 0)

  const setRouteLoading = (loading: boolean) => {
    routeLoading.value = loading
  }

  const startRequest = (routePath?: string) => {
    const key = routePath || currentRoutePath.value || '/'
    pendingByRoute.value = {
      ...pendingByRoute.value,
      [key]: (pendingByRoute.value[key] || 0) + 1,
    }

    let stopped = false
    return () => {
      if (stopped) return
      stopped = true
      const next = Math.max(0, (pendingByRoute.value[key] || 0) - 1)
      const updated = { ...pendingByRoute.value }
      if (next === 0) {
        delete updated[key]
      } else {
        updated[key] = next
      }
      pendingByRoute.value = updated
    }
  }

  return {
    isPageLoading,
    activeRequestCount,
    routeLoading,
    setRouteLoading,
    startRequest,
  }
}
