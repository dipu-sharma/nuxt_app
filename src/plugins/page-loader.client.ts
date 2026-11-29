// src/plugins/page-loader.client.ts
import { usePageLoader } from '~/composables/usePageLoader'

export default defineNuxtPlugin((nuxtApp) => {
  const { setRouteLoading } = usePageLoader()

  nuxtApp.hook('page:start', () => {
    setRouteLoading(true)
  })

  nuxtApp.hook('page:finish', () => {
    setRouteLoading(false)
  })

  nuxtApp.hook('app:error', () => {
    setRouteLoading(false)
  })
})
