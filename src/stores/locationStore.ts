import { defineStore } from 'pinia'
import { useAddress } from '~/composables/useAddress'
import { useAuthStore } from '~/stores/auth'

export const useLocationStore = defineStore('location', {
  state: () => ({
    lat: 19.0596, // Default: Bandra West, Mumbai
    lng: 72.8295,
    addressText: 'Bandra West, Mumbai (400050)',
    isHyperlocalOnly: true, // Default to true: strictly show items within 3km
    detectingGps: false,
    source: 'default' as 'default' | 'saved_address' | 'browser_gps' | 'custom',
    isInitialized: false,
  }),

  getters: {
    hasCoordinates: (state) => typeof state.lat === 'number' && typeof state.lng === 'number',
    coordinates: (state) => ({ lat: state.lat, lng: state.lng }),
  },

  actions: {
    async initLocation() {
      if (this.isInitialized) return
      this.isInitialized = true

      if (!import.meta.client) return

      // 1. Check local storage cache
      try {
        const cached = localStorage.getItem('user_hyperlocal_location')
        if (cached) {
          const parsed = JSON.parse(cached)
          if (parsed.lat && parsed.lng) {
            this.lat = parsed.lat
            this.lng = parsed.lng
            this.addressText = parsed.addressText || this.addressText
            this.source = parsed.source || 'default'
            if (parsed.isHyperlocalOnly !== undefined) {
              this.isHyperlocalOnly = parsed.isHyperlocalOnly
            }
          }
        }
      } catch (e) {
        console.warn('Failed to parse cached location', e)
      }

      // 2. If logged in, attempt to fetch user's saved addresses
      const authStore = useAuthStore()
      if (authStore.isAuthenticated) {
        try {
          const { getAddresses } = useAddress()
          const res = await getAddresses()
          const list = res?.data || []
          // Check for default address or first address with valid coordinates
          const savedAddr = list.find((a: any) => a.is_default && a.latitude && a.longitude) ||
                            list.find((a: any) => a.latitude && a.longitude)
          if (savedAddr) {
            this.lat = Number(savedAddr.latitude)
            this.lng = Number(savedAddr.longitude)
            const parts = [savedAddr.address_line1, savedAddr.city, savedAddr.pincode].filter(Boolean)
            this.addressText = parts.length ? parts.join(', ') : (savedAddr.city || 'Saved Address')
            this.source = 'saved_address'
            this.persist()
            return
          }
        } catch (e) {
          console.warn('Could not fetch user addresses for location initialization:', e)
        }
      }

      // 3. If no address was found and source is still default, try auto-detecting via browser GPS
      if (this.source === 'default') {
        this.detectGps({ silent: true })
      }
    },

    async detectGps(options: { silent?: boolean } = {}) {
      if (!import.meta.client || !navigator.geolocation) return false

      this.detectingGps = true

      return new Promise<boolean>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const latitude = pos.coords.latitude
            const longitude = pos.coords.longitude
            this.lat = latitude
            this.lng = longitude
            this.source = 'browser_gps'
            this.addressText = `GPS (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`

            // Try reverse geocoding via OpenStreetMap Nominatim for human-friendly label
            try {
              const geoRes: any = await $fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`,
                {
                  headers: { 'User-Agent': 'DShop-QuickCommerce/1.0' },
                  timeout: 3000,
                }
              )
              if (geoRes?.address) {
                const road = geoRes.address.road || geoRes.address.suburb || geoRes.address.neighbourhood || ''
                const city = geoRes.address.city || geoRes.address.town || geoRes.address.suburb || geoRes.address.state_district || ''
                const text = [road, city].filter(Boolean).join(', ')
                if (text) {
                  this.addressText = text
                }
              }
            } catch (err) {
              // Ignore geocoding failure and keep GPS coordinate label
            }

            this.detectingGps = false
            this.persist()
            resolve(true)
          },
          (err) => {
            this.detectingGps = false
            if (!options.silent) {
              console.warn('GPS detection denied or failed:', err?.message || err)
            }
            resolve(false)
          },
          { timeout: 8000, enableHighAccuracy: true }
        )
      })
    },

    setCoordinates(lat: number, lng: number, addressText?: string, source: 'saved_address' | 'browser_gps' | 'custom' = 'custom') {
      this.lat = lat
      this.lng = lng
      if (addressText) this.addressText = addressText
      this.source = source
      this.persist()
    },

    setHyperlocalOnly(val: boolean) {
      this.isHyperlocalOnly = val
      this.persist()
    },

    toggleHyperlocalOnly() {
      this.isHyperlocalOnly = !this.isHyperlocalOnly
      this.persist()
    },

    persist() {
      if (!import.meta.client) return
      try {
        localStorage.setItem('user_hyperlocal_location', JSON.stringify({
          lat: this.lat,
          lng: this.lng,
          addressText: this.addressText,
          source: this.source,
          isHyperlocalOnly: this.isHyperlocalOnly,
        }))
      } catch (e) {
        console.warn('Failed to persist location state:', e)
      }
    },
  },
})
