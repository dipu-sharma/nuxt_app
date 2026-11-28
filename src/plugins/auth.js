import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin(() => {
	const authStore = useAuthStore()
	authStore.checkAuth()

	if (import.meta.client) {
		window.addEventListener('storage', (event) => {
			if (event.key === 'auth_logout_sync') {
				authStore.token = null
				authStore.role = null
				authStore.user = null
				authStore.businessStatus = null
				const tokenCookie = useCookie('auth_token')
				tokenCookie.value = null
				const roleCookie = useCookie('role')
				roleCookie.value = null
				navigateTo('/login')
			}
		})
	}
})
