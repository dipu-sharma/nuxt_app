import { defineStore } from 'pinia'
import { useCart } from '~/composables/useCart'
import { useAuthStore } from '~/stores/auth'

export const useCartStore = defineStore('cart', {
  state: () => ({
    cartId: '',
    items: [],
    loading: false,
    _fetchPromise: null,
  }),
  getters: {
    totalItems: (state) => {
      if (!Array.isArray(state.items)) return 0
      return state.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
    },
    isInCart: (state) => (productId: string | number | undefined | null) => {
      if (!Array.isArray(state.items) || productId == null || productId === '') return false
      const target = String(productId).trim()
      return state.items.some(item => {
        const p = item.product || {}
        const candidates = [
          item.product_id,
          p.product_id,
          item.id,
          p.id,
          item.productId,
          p.productId,
        ].filter(v => v != null && v !== '').map(v => String(v).trim())
        return candidates.includes(target)
      })
    }
  },
  actions: {
    async fetchCart(force = false) {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) {
        this.items = []
        this.cartId = ''
        return
      }
      
      if (!force && this._fetchPromise) {
        return this._fetchPromise
      }

      this.loading = true
      this._fetchPromise = (async () => {
        try {
          const { getCart } = useCart()
          const res = await getCart()
          this.cartId = res?.data?.cart_id || ''
          this.items = res?.data?.items || res?.data || []
        } catch (err) {
          this.cartId = ''
          this.items = []
        } finally {
          this.loading = false
          this._fetchPromise = null
        }
      })()

      return this._fetchPromise
    },
    async addProductToCart(productId: string, quantity: number = 1) {
      try {
        const { addToCart } = useCart()
        const res = await addToCart(productId, quantity)
        // Immediately sync local store items from API response for instantaneous UI update
        if (res?.data?.items && Array.isArray(res.data.items)) {
          this.cartId = res.data.cart_id || this.cartId
          this.items = res.data.items
        }
        await this.fetchCart(true) // Force fresh fetch to ensure store is 100% in sync
      } catch (err) {
        console.error('Failed to add to cart', err)
        throw err
      }
    }
  }
})
