export const useSSO = () => {
	const config = useRuntimeConfig()

	const generateState = () => {
		// Random state for OAuth CSRF protection, persisted until the callback returns.
		const state = import.meta.server
			? null
			: typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `${Date.now()}-${Math.random().toString(36).slice(2)}`

		if (state && import.meta.client) {
			sessionStorage.setItem('sso_state', state)
		}
		return state
	}

	const handleGoogleLogin = () => {
		if (!import.meta.client) return
		const state = generateState()
		if (!config.public.GOOGLE_CLIENT_ID) {
			console.warn('GOOGLE_CLIENT_ID is not configured')
			return
		}
		const params = new URLSearchParams({
			response_type: 'code',
			client_id: config.public.GOOGLE_CLIENT_ID,
			redirect_uri: `${config.public.APP_URL}/sso/google`,
			scope: 'email profile',
			state: state || '',
		})
		window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
	}

	const handleFacebookLogin = () => {
		if (!import.meta.client) return
		const state = generateState()
		if (!config.public.FACEBOOK_CLIENT_ID) {
			console.warn('FACEBOOK_CLIENT_ID is not configured')
			return
		}
		const params = new URLSearchParams({
			client_id: config.public.FACEBOOK_CLIENT_ID,
			redirect_uri: `${config.public.APP_URL}/sso/facebook`,
			scope: 'email',
			state: state || '',
		})
		window.location.href = `https://www.facebook.com/v13.0/dialog/oauth?${params.toString()}`
	}

	return {
		handleGoogleLogin,
		handleFacebookLogin,
	}
}
