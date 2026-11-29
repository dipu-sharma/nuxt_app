// src/composables/useApi.ts
import { toast } from 'vue3-toastify'
import { usePageLoader } from './usePageLoader'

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

  const buildNormalizedCacheKey = (reqPath: string, fetchOpts: any): string => {
    const [rawPath, inlineQuery = ''] = reqPath.split('?')
    const normalizedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath
    const mergedParams = new URLSearchParams(inlineQuery)
    const extraParams = fetchOpts.params || fetchOpts.query
    if (extraParams && typeof extraParams === 'object') {
      Object.keys(extraParams)
        .sort()
        .forEach((key) => {
          const val = extraParams[key]
          if (val !== undefined && val !== null && val !== '') {
            mergedParams.set(key, String(val))
          }
        })
    }
    const sortedEntries = Array.from(mergedParams.entries()).sort(([a], [b]) => a.localeCompare(b))
    const queryStr = new URLSearchParams(sortedEntries).toString()
    const bizHeader = fetchOpts.headers?.['X-Business-ID'] || ''
    return `${normalizedPath}${queryStr ? '?' + queryStr : ''}${bizHeader ? `#biz=${bizHeader}` : ''}`
  }

  const enqueueClientRequest = <T>(nuxtApp: any, task: () => Promise<T>): Promise<T> => {
    if (!import.meta.client) {
      return task()
    }
    if (!nuxtApp._apiQueue) {
      nuxtApp._apiQueue = Promise.resolve()
    }
    const next = nuxtApp._apiQueue.then(task, task)
    nuxtApp._apiQueue = next.catch(() => {})
    return next
  }

  return async (request: string, options: any = {}) => {
    const { silent = false, ...fetchOptions } = options || {}
    const method = (fetchOptions.method || 'GET').toUpperCase()

    // Prevent duplicate /api/api/ in the final URL if API_BASE_URL already includes /api
    if (baseURL.endsWith('/api') && request.startsWith('/api/')) {
      request = request.replace(/^\/api/, '')
    }

    const nuxtApp = useNuxtApp()

    // Deduplicate concurrent GET calls (including aliases with different query order or trailing slashes)
    if (method === 'GET') {
      if (!(nuxtApp as any)._inFlightRequests) {
        (nuxtApp as any)._inFlightRequests = new Map<string, Promise<any>>()
      }
      const inFlightRequests = (nuxtApp as any)._inFlightRequests as Map<string, Promise<any>>
      const cacheKey = buildNormalizedCacheKey(request, fetchOptions)

      if (inFlightRequests.has(cacheKey)) {
        return await inFlightRequests.get(cacheKey)
      }

      const stopLoader =
        import.meta.client && !silent
          ? usePageLoader().startRequest(nuxtApp.$router?.currentRoute?.value?.path || '/')
          : null

      const promise = enqueueClientRequest(nuxtApp, () => {
        if (fetchOptions.signal?.aborted) {
          return Promise.reject(new DOMException('Aborted', 'AbortError'))
        }
        return fetchInstance(request, fetchOptions)
      })
      inFlightRequests.set(cacheKey, promise)

      try {
        return await promise
      } finally {
        inFlightRequests.delete(cacheKey)
        stopLoader?.()
      }
    }

    const stopLoader =
      import.meta.client && !silent
        ? usePageLoader().startRequest(nuxtApp.$router?.currentRoute?.value?.path || '/')
        : null

    try {
      return await enqueueClientRequest(nuxtApp, () => fetchInstance(request, fetchOptions))
    } finally {
      stopLoader?.()
    }
  }
}
