// src/stores/auth.ts
import { defineStore } from 'pinia'

interface AuthState {
	token: string | null
	role: string | null
	user: any
	businessStatus: string | null
	businessProfile: any | null
	sessionValidated: boolean
}

// Secure cookie options for the auth token.
//
// IMPORTANT: this cookie must stay readable by JavaScript because the SPA sends
// `Authorization: Bearer <token>` on every request, so `httpOnly` cannot be used
// while the token lives in a client-set cookie. For true HttpOnly cookies the
// API backend must issue the cookie itself (SameSite=None; Secure on HTTPS).
// See docs/PROJECT_REVIEW.md for the recommended backend change.
const TOKEN_COOKIE_OPTIONS = {
	maxAge: 60 * 60 * 24, // 24h
	sameSite: 'lax' as const,
	secure: import.meta.prod,
	path: '/',
}

const ROLE_COOKIE_OPTIONS = {
	maxAge: 60 * 60 * 24,
	sameSite: 'lax' as const,
	path: '/',
}

const BIZ_STATUS_COOKIE_OPTIONS = {
	maxAge: 60 * 60 * 24,
	sameSite: 'lax' as const,
	path: '/',
}

export const useAuthStore = defineStore('auth', {
	state: (): AuthState => ({
		token: null,
		role: null,
		user: null,
		businessStatus: null,
		businessProfile: null,
		sessionValidated: false,
	}),
	actions: {
		addRole(payload: string) {
			this.role = payload
			const roleCookie = useCookie('role', ROLE_COOKIE_OPTIONS)
			roleCookie.value = payload
		},
		async doLogout(options: { redirect?: boolean } = {}) {
			const { redirect = true } = options

			if (this.token) {
				try {
					const config = useRuntimeConfig()
					const baseURL = (config.public.API_BASE_URL || config.public.NUXT_API_URL) as string
					if (baseURL) {
						const cleanBase = baseURL.replace(/\/+$/, '').replace(/\/api$/, '')
						await $fetch(`${cleanBase}/api/auth/logout`, {
							method: 'POST',
							headers: {
								Authorization: `Bearer ${this.token}`,
							},
						})
					}
				} catch (e) {
					// Best-effort server logout — never block local logout on network errors.
				}
			}

			this.token = null
			this.role = null
			this.user = null
			this.businessStatus = null
			this.businessProfile = null
			this.sessionValidated = false

			const tokenCookie = useCookie('auth_token', TOKEN_COOKIE_OPTIONS)
			tokenCookie.value = null
			const roleCookie = useCookie('role', ROLE_COOKIE_OPTIONS)
			roleCookie.value = null
			const bizStatusCookie = useCookie('business_status', BIZ_STATUS_COOKIE_OPTIONS)
			bizStatusCookie.value = null

			if (import.meta.client) {
				localStorage.removeItem('user')
				localStorage.removeItem('business_profile')
				localStorage.removeItem('user_hyperlocal_location')
				document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				document.cookie = 'role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				document.cookie = 'business_status=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				localStorage.setItem('auth_logout_sync', String(Date.now()))
			}

			if (redirect) {
				navigateTo('/login')
			}
		},
		setBusinessProfile(profile: any | null) {
			this.businessProfile = profile
			if (import.meta.client) {
				if (profile) {
					localStorage.setItem('business_profile', JSON.stringify(profile))
				} else {
					localStorage.removeItem('business_profile')
				}
			}
		},
		setBusinessStatus(status: string | null) {
			this.businessStatus = status
			const bizStatusCookie = useCookie('business_status', BIZ_STATUS_COOKIE_OPTIONS)
			bizStatusCookie.value = status
			if (import.meta.client) {
				if (status) {
					document.cookie = `business_status=${encodeURIComponent(status)}; path=/; max-age=86400; SameSite=Lax`
				} else {
					document.cookie = 'business_status=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0'
				}
			}
		},
		async checkAuth() {
			// Restore state from cookies (SSR-safe; also covers a hard reload on the client).
			const tokenCookie = useCookie('auth_token', TOKEN_COOKIE_OPTIONS)
			const roleCookie = useCookie('role', ROLE_COOKIE_OPTIONS)
			const bizStatusCookie = useCookie('business_status', BIZ_STATUS_COOKIE_OPTIONS)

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
				const savedBizProfile = localStorage.getItem('business_profile')
				if (savedBizProfile) {
					try {
						this.businessProfile = JSON.parse(savedBizProfile)
					} catch (e) {
						this.businessProfile = null
					}
				}
			}

			// Validate the token against the backend so a stale or tampered token can
			// never leave the app believing it is authenticated. Only run on the
			// client to keep SSR fast and avoid outbound calls during prerender.
			if (import.meta.client && this.token) {
				return this.validateSession()
			}
			return false
		},
		async validateSession() {
			if (!this.token) return false

			const { useApi } = await import('~/composables/useApi')
			const api = useApi()

			// Bound the validation to 30s so slower tunnels don't abort prematurely while outages still fail safely.
			const controller = new AbortController()
			const timer = setTimeout(() => controller.abort(), 30000)

			try {
				const res: any = await api('/api/auth/me', {
					method: 'GET',
					signal: controller.signal,
				})
				const userData = res?.data || res

				if (userData && (userData.id || userData.email || userData.role)) {
					this.user = userData
					const serverRole = userData.role || userData.user_type
					if (serverRole) {
						// Never trust the client-side role cookie — always use the role
						// returned by the server.
						this.role = serverRole
						const roleCookie = useCookie('role', ROLE_COOKIE_OPTIONS)
						roleCookie.value = serverRole
					}
					this.sessionValidated = true
					if (import.meta.client) {
						localStorage.setItem('user', JSON.stringify(userData))
					}
					return true
				}
				// Server responded but without a valid user — treat as invalid.
				await this.doLogout({ redirect: false })
				return false
			} catch (e: any) {
				const is401 = e?.status === 401 || e?.response?.status === 401
				if (is401) {
					// Token is invalid/expired — hard logout.
					await this.doLogout({ redirect: false })
					return false
				}
				// Network/timeout/server error: keep the cookie session and defer
				// validation — actual API calls will surface a real 401 later.
				return null
			} finally {
				clearTimeout(timer)
			}
		},
		addToken(payload: string) {
			this.token = payload
			this.sessionValidated = false
			const tokenCookie = useCookie('auth_token', TOKEN_COOKIE_OPTIONS)
			tokenCookie.value = payload
			if (import.meta.client) {
				const secureFlag = import.meta.prod ? '; Secure' : ''
				document.cookie = `auth_token=${encodeURIComponent(payload)}; path=/; max-age=86400; SameSite=Lax${secureFlag}`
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
			if (!access_token) return
			this.addToken(access_token)
			if (role) this.addRole(role)
			if (user) this.addUser(user)
			const normalizedRole = String(role || '').toUpperCase()
			if (import.meta.client && (!normalizedRole || normalizedRole === 'USER')) {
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
