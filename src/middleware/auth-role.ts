// src/middleware/auth-role.ts
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
	const authStore = useAuthStore()
	const { token, role, businessStatus } = storeToRefs(authStore)

	// Sync state from cookies (SSR-safe)
	const cookieToken = useCookie('auth_token').value
	if (cookieToken) {
		token.value = cookieToken
	}
	const cookieRole = useCookie('role').value
	if (cookieRole) {
		role.value = cookieRole
	}
	const cookieBizStatus = useCookie('business_status').value
	if (cookieBizStatus && !authStore.businessStatus) {
		authStore.businessStatus = cookieBizStatus
	}

	// Public routes
	const publicRoutes = ['/login', '/register', '/forgot-password', '/verification']
	const isPublicRoute = publicRoutes.some((route) => to?.path?.startsWith(route))

	// Allow public routes
	if (isPublicRoute) {
		if (token.value && ['/login', '/register'].includes(to.path)) {
			const homePage = role.value ? getRoleHome(role.value) : '/'
			return navigateTo(homePage)
		}
		return
	}

	// Check authentication
	if (!token.value) {
		return navigateTo('/login')
	}

	// Security: validate the session against the server before granting access.
	// The role cookie is client-controllable, so we never trust it for
	// authorization — the backend enforces real permissions. On the client we
	// re-validate once per app session; `validateSession()` overwrites the role
	// with the server-provided value. A `null` result means the backend was
	// unreachable — allow the request through rather than force-logging out.
	if (import.meta.client && !authStore.sessionValidated) {
		const valid = await authStore.validateSession()
		if (valid === false) return navigateTo('/login')
	}

	// Role-based redirection for root
	if (to.path === '/' && role.value) {
		return navigateTo(getRoleHome(role.value))
	}

	// Business setup and status routing check (Only BUSINESS_OWNER requires setup check; BUSINESS_MEMBER is invited staff)
	if (role.value === 'BUSINESS_OWNER') {
		if (import.meta.client && authStore.businessStatus === null && token.value) {
			try {
				const { getProfile } = useBusinessProfile()
				const res = await getProfile()
				const bizData = res?.data?.[0] || res?.data || res
				if (bizData && (bizData.status || bizData.business_id)) {
					authStore.setBusinessProfile(bizData)
					const status = bizData.status || 'ACTIVE'
					authStore.setBusinessStatus(status)
				} else {
					authStore.setBusinessProfile(null)
					authStore.setBusinessStatus('NOT_SET')
				}
			} catch (err: any) {
				const status = err?.response?.status || err?.statusCode || err?.status
				// Only if backend explicitly responded 404 (No business found) should we mark NOT_SET
				if (status === 404) {
					authStore.setBusinessStatus('NOT_SET')
				} else {
					console.error('Failed to fetch business profile in middleware:', err)
					// Do not overwrite businessStatus on temporary network/server error
				}
			}
		}

		if (businessStatus.value === 'NOT_SET' || businessStatus.value === 'PENDING') {
			if (to.path !== '/business/setup') {
				return navigateTo('/business/setup')
			}
		} else if (businessStatus.value === 'ACTIVE') {
			if (to.path === '/business/setup') {
				return navigateTo('/business')
			}
		}
	}

	// Role-based access control (UI-only convenience; backend must authorize)
	if (role.value) {
		const rolePathPrefix = getRolePathPrefix(role.value)
		const sharedRoutes = ['/settings', '/profile', '/logout', '/business/branches', '/business/setup', '/user']

		const isSharedRoute = sharedRoutes.some((route) => to?.path?.startsWith(route))
		const isRoleAllowed = to.path.startsWith(rolePathPrefix) || isSharedRoute

		if (!isRoleAllowed) {
			return navigateTo(getRoleHome(role.value))
		}
	}

	// Explicit meta roles check
	const rawRouteRoles = to.meta.roles || to.meta.role
	if (rawRouteRoles && role.value) {
		const routeRoles = Array.isArray(rawRouteRoles) ? rawRouteRoles : [rawRouteRoles]
		const hasAccess = routeRoles.some((r) => {
			if (typeof r !== 'string') return false
			const reqRole = r.toUpperCase()
			const userRole = role.value.toUpperCase()
			if (reqRole === userRole) return true
			if (userRole === 'SUPERADMIN' && reqRole === 'ADMIN') return true
			return false
		})
		if (!hasAccess) {
			return navigateTo('/403')
		}
	}
})

function getRoleHome(role: string): string {
	switch (role?.toUpperCase()) {
		case 'SUPERADMIN':
		case 'ADMIN':
			return '/admin'
		case 'BUSINESS_OWNER':
		case 'BUSINESS_MEMBER':
			return '/business'
		case 'USER':
			return '/user'
		default:
			return '/'
	}
}

function getRolePathPrefix(role: string): string {
	switch (role?.toUpperCase()) {
		case 'SUPERADMIN':
		case 'ADMIN':
			return '/admin'
		case 'BUSINESS_OWNER':
		case 'BUSINESS_MEMBER':
			return '/business'
		case 'USER':
			return '/user'
		default:
			return '/'
	}
}
