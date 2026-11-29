export const useImageUrl = () => {
  const config = useRuntimeConfig()
  const getImageUrl = (url: string | null | undefined) => {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    const baseUrl = config.public.API_BASE_URL as string
    if (!baseUrl) return url
    const cleanUrl = url.startsWith('/') ? url : `/${url}`
    const cleanBaseUrl = baseUrl.replace(/\/+$/, '').replace(/\/api$/, '')
    return `${cleanBaseUrl}${cleanUrl}`
  }
  return { getImageUrl }
}
