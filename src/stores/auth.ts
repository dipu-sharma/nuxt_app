// src/stores/auth.ts
import { defineStore } from 'pinia'

interface AuthState {
	token: string | null
	role: string | null
	user: any
	businessStatus: string | null
}

export const useAuthStore = defineStore('auth', {
	state: (): AuthState => ({
		token: null,
		role: null,
		user: null,
		businessStatus: null,
	}),
	actions: {
		addRole(payload: string) {
			this.role = payload
			const roleCookie = useCookie('role')
			roleCookie.value = payload
		},
		async doLogout() {
			if (this.token) {
				try {
					const config = useRuntimeConfig()
					const baseURL = config.public.API_BASE_URL || 'http://192.168.157.128:8001'
					await $fetch(`${baseURL}/api/auth/logout`, {
						method: 'POST',
						headers: {
							'Authorization': `Bearer ${this.token}`
						}
					})
				} catch (e) {
					console.error("Logout API failed", e)
				}
			}

			this.token = null
			this.role = null
			this.user = null
			this.businessStatus = null
			
			const tokenCookie = useCookie('auth_token')
			tokenCookie.value = null
			const roleCookie = useCookie('role')
			roleCookie.value = null
			const bizStatusCookie = useCookie('business_status')
			bizStatusCookie.value = null
			
			if (import.meta.client) {
				localStorage.removeItem('user')
				localStorage.removeItem('user_hyperlocal_location')
				document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				document.cookie = 'role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				document.cookie = 'business_status=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				localStorage.setItem('auth_logout_sync', String(Date.now()))
			}
			
			navigateTo('/login')
		},
		setBusinessStatus(status: string | null) {
			this.businessStatus = status
			const bizStatusCookie = useCookie('business_status')
			bizStatusCookie.value = status
			if (import.meta.client) {
				if (status) {
					document.cookie = `business_status=${encodeURIComponent(status)}; path=/; max-age=86400; SameSite=Lax`
				} else {
					document.cookie = 'business_status=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				}
			}
		},
		checkAuth() {
			const tokenCookie = useCookie('auth_token')
			const roleCookie = useCookie('role')
			const bizStatusCookie = useCookie('business_status')
			
			this.token = tokenCookie.value || null
			if (!this.token && import.meta.client) {
				const match = document.cookie.match(/(?:^|; )auth_token=([^;]*)/)
				if (match) this.token = decodeURIComponent(match[1])
			}
			this.role = roleCookie.value || null
			if (!this.role && import.meta.client) {
				const match = document.cookie.match(/(?:^|; )role=([^;]*)/)
				if (match) this.role = decodeURIComponent(match[1])
			}
			this.businessStatus = bizStatusCookie.value || null
			
			if (import.meta.client) {
				const savedUser = localStorage.getItem('user')
				if (savedUser) {
					try {
						this.user = JSON.parse(savedUser)
					} catch (e) {
						this.user = null
					}
				}
			}
		},
		addToken(payload: string) {
			this.token = payload
			const tokenCookie = useCookie('auth_token')
			tokenCookie.value = payload
			// Also set directly on document.cookie so getRawCookie() in useApi picks it up immediately
			if (import.meta.client) {
				document.cookie = `auth_token=${encodeURIComponent(payload)}; path=/; max-age=86400; SameSite=Lax`
			}
		},
		addUser(payload: any) {
			this.user = payload
			if (import.meta.client) {
				localStorage.setItem('user', JSON.stringify(payload))
			}
		},
		setLoginData(loginResponse: any) {
			const { access_token, role, user } = loginResponse.data || loginResponse
			this.addToken(access_token)
			this.addRole(role)
			if (user) {
				this.addUser(user)
			}
			if (import.meta.client) {
				import('~/stores/locationStore').then(({ useLocationStore }) => {
					const locationStore = useLocationStore()
					locationStore.isInitialized = false
					locationStore.initLocation()
				}).catch(() => {})
			}
		},
	},
	getters: {
		getToken: (state) => state.token,
		getUser: (state) => state.user,
		getRole: (state) => state.role,
		isAuthenticated: (state) => !!state.token,
	},
})
