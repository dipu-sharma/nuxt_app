// src/composables/useApi.ts
import { toast } from 'vue3-toastify'

export const useApi = () => {
  const config = useRuntimeConfig()
  const baseURL = import.meta.server
    ? ((config.serverApiUrl as string) || (config.API_BASE_URL as string) || 'http://app:8000')
    : ((config.public.API_BASE_URL as string) || 'http://localhost:8001')

  // Nuxt reactive cookie ref — works on server and initially on client.
  // The store writes this cookie on login, so the value is always fresh.
  const tokenCookie = useCookie('auth_token')

  const fetchInstance = $fetch.create({
    baseURL,
    timeout: 15000,
    async onRequest({ options }) {
      const { useAuthStore } = await import('~/stores/auth')
      const authStore = useAuthStore()
      // Prefer the in-memory store token (always fresh), fall back to the cookie.
      const token = authStore.token || tokenCookie.value || null

      const headers = {
        Accept: 'application/json',
        ...(options.headers as Record<string, string> || {}),
      }

      if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json'
      }

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      options.headers = headers
    },
    async onResponseError({ response }) {
      const message =
        (response._data as any)?.message ||
        (response._data as any)?.detail ||
        'An error occurred'

      if (response.status === 401) {
        // Single, centralized 401 handler: log the session out and redirect.
        const { useAuthStore } = await import('~/stores/auth')
        const authStore = useAuthStore()
        await authStore.doLogout({ redirect: true })
        return
      }

      if (response.status !== 403 && response.status !== 404) {
        const { handleAxiosError } = await import('@/utils/ErrorHandle/error')
        handleAxiosError(response.status, message, toast)
      }
    },
  })

  return async (request: string, options: any = {}) => {
    const method = (options.method || 'GET').toUpperCase()

    // Prevent duplicate /api/api/ in the final URL if API_BASE_URL already includes /api
    if (baseURL.endsWith('/api') && request.startsWith('/api/')) {
      request = request.replace(/^\/api/, '')
    }

    // Only deduplicate GET requests
    if (method !== 'GET') {
      return fetchInstance(request, options)
    }

    const nuxtApp = useNuxtApp()
    // Attach in-flight cache to NuxtApp instance to prevent cross-request pollution during SSR
    if (!(nuxtApp as any)._inFlightRequests) {
      (nuxtApp as any)._inFlightRequests = new Map<string, Promise<any>>()
    }
    const inFlightRequests = (nuxtApp as any)._inFlightRequests as Map<string, Promise<any>>

    // Create a unique key based on URL and query params
    const queryStr = options.params ? new URLSearchParams(options.params).toString() : (options.query ? new URLSearchParams(options.query).toString() : '')
    const cacheKey = `${request}${queryStr ? '?' + queryStr : ''}`

    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)
    }

    const promise = fetchInstance(request, options)
    inFlightRequests.set(cacheKey, promise)

    try {
      return await promise
    } finally {
      inFlightRequests.delete(cacheKey)
    }
  }
}
