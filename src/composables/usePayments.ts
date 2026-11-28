// src/composables/usePayments.ts
import { useApi } from './useApi'

export const usePayments = () => {
  const api = useApi()

  return {
    async getConfig() {
      return await api('/api/payments/config', { method: 'GET' })
    },
    async createIntent(payload: any, idempotencyKey?: string) {
      const headers: Record<string, string> = {}
      if (idempotencyKey) {
        headers['Idempotency-Key'] = idempotencyKey
      }
      return await api('/api/payments/create-intent', { method: 'POST', body: payload, headers })
    },
    async confirmPayment(payload: any) {
      return await api('/api/payments/confirm', { method: 'POST', body: payload })
    },
    async getStatus(paymentIntentId: string) {
      return await api(`/api/payments/status/${paymentIntentId}`, { method: 'GET' })
    },
    async cancelPayment(paymentIntentId: string) {
      return await api(`/api/payments/cancel/${paymentIntentId}`, { method: 'POST' })
    },
    async getOrderPayments(orderId: string | number) {
      return await api(`/api/payments/order/${orderId}`, { method: 'GET' })
    },
    async getMyPayments(params: Record<string, any> = {}) {
      return await api('/api/payments/my-payments', { method: 'GET', query: params })
    },
    async getPaymentDetails(paymentId: string | number) {
      return await api(`/api/payments/${paymentId}`, { method: 'GET' })
    },
    async createRefund(payload: any) {
      return await api('/api/payments/refund', { method: 'POST', body: payload })
    },
    async getPaymentRefunds(paymentId: string | number, params: Record<string, any> = {}) {
      return await api(`/api/payments/refunds/payment/${paymentId}`, { method: 'GET', query: params })
    },
    async createCustomer(payload: any) {
      return await api('/api/payments/customer/create', { method: 'POST', body: payload })
    },
    async getUpiQrCode(orderId: string | number) {
      return await api(`/api/payments/upi-qr/${orderId}`, { method: 'GET' })
    },
  }
}
