import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
export default function useApiCall() {
	const config = useRuntimeConfig()
	const BASE_URL = import.meta.server
		? (config.API_BASE_URL || config.public.API_BASE_URL || 'http://app:8000')
		: (config.public.API_BASE_URL || 'http://localhost:8001')
	const authStore = useAuthStore()
	axios.defaults.withCredentials = true

	const api = axios.create({
		baseURL: BASE_URL,
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		withCredentials: true,
	})

	const callApi = async (method, endpoint, payload = null, queryParams = null, isTokenRequired = false) => {
		const headers = {}

		if (isTokenRequired && authStore.token) {
			headers['Authorization'] = `Bearer ${authStore.token}`
		}
		let url = endpoint
		if (queryParams) {
			const queryString = new URLSearchParams(queryParams).toString()
			url += `?${queryString}`
		}

		const response = await api({
			method,
			url,
			data: payload,
			headers,
		})

		return response.data
	}

	return {
		callApi,
	}
}
