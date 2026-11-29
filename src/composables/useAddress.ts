// src/composables/useAddress.ts
import { useApi } from './useApi'

export const useAddress = () => {
  const api = useApi()

  const buildAddressPayload = (payload: any) => {
    const isWork = !!payload.is_work
    const isBilling = !!payload.is_billing
    const isHome = payload.is_home !== undefined ? !!payload.is_home : (!isWork && !isBilling)
    return {
      address_line_1: payload.address_line1,
      address_line_2: payload.address_line2 || '',
      city: payload.city,
      state: payload.state,
      country: payload.country || 'India',
      zip_code: payload.pincode,
      is_default: !!payload.is_default,
      is_billing: isBilling,
      is_home: isHome,
      is_work: isWork,
      is_other: !!payload.is_other,
      landmark: payload.landmark || '',
      label: payload.label || (isWork || isBilling ? 'Business' : payload.is_other ? 'Other' : 'Home'),
      latitude: payload.latitude,
      longitude: payload.longitude,
    }
  }

  return {
    /** Get all addresses for logged-in user */
    async getAddresses() {
      const res: any = await api('/api/address/', { method: 'GET' })
      // Normalize backend snake_case format to frontend keys
      const list = res?.data || res || []
      const normalized = (Array.isArray(list) ? list : []).map((addr: any) => ({
        ...addr,
        id: addr.address_id || addr.id, // Use address_id string as general frontend id
        db_id: addr.id, // Store numeric database id as db_id for updates
        address_line1: addr.address_line_1 || addr.address_line1 || '',
        address_line2: addr.address_line_2 || addr.address_line2 || '',
        pincode: addr.zip_code || addr.pincode || ''
      }))
      return { data: normalized }
    },

    /** Add a new address */
    async addAddress(payload: {
      address_line1: string
      address_line2?: string
      city: string
      state: string
      country: string
      pincode: string
      is_default?: boolean
      is_billing?: boolean
      is_home?: boolean
      is_work?: boolean
      is_other?: boolean
      landmark?: string
      label?: string
      latitude?: number | null
      longitude?: number | null
    }) {
      return await api('/api/address/', { method: 'POST', body: buildAddressPayload(payload) })
    },

    /** Update the user's default/latest address (omits id per AddressCreateSchema) */
    async updateAddress(payload: any) {
      return await api('/api/address/', {
        method: 'PUT',
        body: buildAddressPayload(payload),
      })
    },
  }
}
