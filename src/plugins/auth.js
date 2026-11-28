import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin(async () => {
	const authStore = useAuthStore()
	await authStore.checkAuth()

	if (import.meta.client) {
		window.addEventListener('storage', (event) => {
			if (event.key === 'auth_logout_sync') {
				authStore.token = null
				authStore.role = null
				authStore.user = null
				authStore.businessStatus = null
				authStore.sessionValidated = false
				const tokenCookie = useCookie('auth_token')
				tokenCookie.value = null
				const roleCookie = useCookie('role')
				roleCookie.value = null
				const bizStatusCookie = useCookie('business_status')
				bizStatusCookie.value = null
				navigateTo('/login')
			}
		})
	}
})
