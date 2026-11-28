// src/composables/useRiders.ts
import { useApi } from './useApi'

export const useRiders = () => {
  const api = useApi()

  return {
    /** Get all business delivery partners */
    async getBusinessRiders(params: Record<string, any> = {}) {
      return await api('/api/business/riders', { method: 'GET', query: params })
    },

    /** Register a new rider to the business fleet */
    async createBusinessRider(payload: {
      name: string
      phone: string
      email?: string
      branch_id?: number | null
      vehicle_type: string
      vehicle_number: string
      driving_license?: string
      aadhar_number?: string
      current_zone?: string
      emergency_contact?: string
      notes?: string
    }) {
      return await api('/api/business/riders', {
        method: 'POST',
        body: payload,
      })
    },

    /** Get rider details */
    async getRiderDetails(riderId: string | number) {
      return await api(`/api/business/riders/${riderId}`, { method: 'GET' })
    },

    /** Update rider status, KYC, or vehicle details */
    async updateBusinessRider(riderId: string | number, payload: Record<string, any>) {
      return await api(`/api/business/riders/${riderId}`, {
        method: 'PATCH',
        body: payload,
      })
    },

    /** Deactivate/delete rider */
    async deleteBusinessRider(riderId: string | number) {
      return await api(`/api/business/riders/${riderId}`, { method: 'DELETE' })
    },

    /** Public candidate delivery partner application */
    async applyPublicDeliveryPartner(payload: {
      name: string
      phone: string
      email?: string
      branch_id?: number | null
      vehicle_type: string
      vehicle_number: string
      driving_license?: string
      aadhar_number?: string
      preferred_zone?: string
    }) {
      return await api('/api/business/riders/public/apply', {
        method: 'POST',
        body: payload,
      })
    },
  }
}
