// src/composables/useInvoices.ts
import { useApi } from './useApi'

export const useInvoices = () => {
  const api = useApi()

  const triggerBlobDownload = (blob: Blob, defaultFilename: string) => {
    if (!import.meta.client) return
    const blobUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = defaultFilename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(blobUrl)
  }

  const getBaseApiUrl = () => {
    const config = useRuntimeConfig()
    const raw = import.meta.server
      ? ((config.serverApiUrl as string) || (config.API_BASE_URL as string) || 'http://app:8000')
      : ((config.public.API_BASE_URL as string) || 'http://localhost:8001')
    return raw.replace(/\/+$/, '').replace(/\/api$/, '')
  }

  const getAuthToken = () => {
    const tokenCookie = useCookie('auth_token')
    if (tokenCookie.value) return tokenCookie.value
    if (import.meta.client) {
      const match = document.cookie.match(/(?:^|; )auth_token=([^;]*)/)
      if (match) return decodeURIComponent(match[1])
    }
    return ''
  }

  return {
    async getInvoices(params: Record<string, any> = {}) {
      return await api('/api/user/invoice/', { method: 'GET', query: params })
    },
    async createInvoice(payload: any) {
      return await api('/api/user/invoice/', { method: 'POST', body: payload })
    },
    async updateInvoice(id: string, payload: any) {
      return await api(`/api/user/invoice/${id}`, { method: 'PUT', body: payload })
    },
    async deleteInvoice(id: string) {
      return await api(`/api/user/invoice/${id}`, { method: 'DELETE' })
    },
    async getInvoiceTemplates() {
      return await api('/api/user/invoice/templates', { method: 'GET' })
    },
    async downloadInvoicePDF(invoiceId: string) {
      const baseURL = getBaseApiUrl()
      const token = getAuthToken()
      const res = await fetch(`${baseURL}/api/user/invoice/${invoiceId}/pdf`, {
        method: 'GET',
        headers: {
          Accept: 'application/pdf',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      })
      if (!res.ok) {
        throw new Error(`Failed to download invoice PDF (${res.status})`)
      }
      const blob = await res.blob()
      triggerBlobDownload(blob, `Invoice_${invoiceId}.pdf`)
      return true
    },
    async getOrderInvoice(orderId: string | number) {
      return await api(`/api/user/invoice/order/${orderId}`, { method: 'GET' })
    },
    async downloadOrderInvoicePDF(orderId: string | number) {
      const baseURL = getBaseApiUrl()
      const token = getAuthToken()
      const res = await fetch(`${baseURL}/api/user/invoice/order/${orderId}/pdf`, {
        method: 'GET',
        headers: {
          Accept: 'application/pdf',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      })
      if (!res.ok) {
        throw new Error(`Failed to download invoice PDF (${res.status})`)
      }
      const blob = await res.blob()
      triggerBlobDownload(blob, `Invoice_${orderId}.pdf`)
      return true
    },
    getInvoiceDownloadUrl(orderId: string | number) {
      const baseURL = getBaseApiUrl()
      const token = getAuthToken()
      return `${baseURL}/api/user/invoice/order/${orderId}/pdf${token ? `?token=${encodeURIComponent(token)}` : ''}`
    },
    getInvoicePreviewUrl(orderId: string | number) {
      const baseURL = getBaseApiUrl()
      const token = getAuthToken()
      return `${baseURL}/api/user/invoice/order/${orderId}/html${token ? `?token=${encodeURIComponent(token)}` : ''}`
    }
  }
}

