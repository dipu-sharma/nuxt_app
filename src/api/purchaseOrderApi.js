import { useApi } from '~/composables/useApi'

export default function () {
	const api = useApi()

	const createPurchaseOrder = async (payload) => {
		return await api('/api/business/inventory/purchase-order', {
			method: 'POST',
			body: payload,
		})
	}

	const getPurchaseOrders = async (queryParams) => {
		return await api('/api/business/inventory/purchase-order', {
			method: 'GET',
			query: queryParams,
		})
	}

	return {
		createPurchaseOrder,
		getPurchaseOrders,
	}
}
