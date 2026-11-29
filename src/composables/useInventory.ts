// src/composables/useInventory.ts
import { useApi } from './useApi'
import { useAuthStore } from '~/stores/auth'

export interface BulkAdjustItem {
  product_id: string | number
  quantity: number
  branch_id?: string | number | null
  reason?: string | null
  adjustment_type?: string
}

export const useInventory = () => {
  const api = useApi()
  const authStore = useAuthStore()
  const base = '/api/business/inventory'

  const getBusinessContext = (customBusinessId?: string | number | null) => {
    const businessId =
      customBusinessId ||
      authStore.user?.business_id ||
      authStore.user?.business?.business_id ||
      authStore.user?.business?.id
    return {
      query: businessId ? { business_id: String(businessId) } : {},
      headers: businessId ? { 'X-Business-ID': String(businessId) } : {},
    }
  }

  const listSuppliers = (
    params: { skip?: number; limit?: number; search?: string; business_id?: string | number } = {},
  ) => {
    const context = getBusinessContext(params.business_id)
    return api(`${base}/suppliers`, {
      method: 'GET',
      query: { ...context.query, ...params },
      headers: context.headers,
    })
  }

  const listPurchaseOrders = (
    params: { branch_id?: string | number; supplier_pk?: string | number; supplier_id?: string | number; business_id?: string | number; skip?: number; limit?: number } = {},
  ) => {
    const context = getBusinessContext(params.business_id)
    return api(`${base}/purchase-orders`, {
      method: 'GET',
      query: { ...context.query, ...params },
      headers: context.headers,
    })
  }

  const getPurchaseOrder = (id: string | number, params: any = {}) => {
    const context = getBusinessContext(params.business_id)
    return api(`${base}/purchase-orders/${id}`, {
      method: 'GET',
      query: { ...context.query, ...params },
      headers: context.headers,
    })
  }

  const getValuation = (params: { business_id?: string | number; skip?: number; limit?: number } = {}) => {
    const context = getBusinessContext(params.business_id)
    return api(`${base}/valuation`, {
      method: 'GET',
      query: { ...context.query, ...params },
      headers: context.headers,
    })
  }

  const listTransfers = (
    params: { transfer_status?: string; branch_id?: string | number; business_id?: string | number; skip?: number; limit?: number } = {},
  ) => {
    const context = getBusinessContext(params.business_id)
    return api(`${base}/stock-transfers`, {
      method: 'GET',
      query: { ...context.query, ...params },
      headers: context.headers,
    })
  }

  const createTransfer = (payload: {
    product_id: string | number
    from_branch_id: string | number
    to_branch_id: string | number
    quantity: number
    notes?: string | null
    business_id?: string | number
  }) => {
    const context = getBusinessContext(payload?.business_id)
    return api(`${base}/stock-transfers`, {
      method: 'POST',
      body: payload,
      query: context.query,
      headers: context.headers,
    })
  }

  return {
    // 1. Dynamic ERP Features & Config
    getFeatures: (businessId?: string | number | null, options: Record<string, any> = {}) => {
      const context = getBusinessContext(businessId)
      return api(`${base}/features`, {
        method: 'GET',
        query: context.query,
        headers: context.headers,
        ...options,
      })
    },

    updateConfig: (payload: Record<string, any>, businessId?: string | number | null) => {
      const context = getBusinessContext(businessId)
      return api(`${base}/features/config`, {
        method: 'PATCH',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },

    // 2. ERP Dashboard
    getDashboard: (businessId?: string | number | null) => {
      const context = getBusinessContext(businessId)
      return api(`${base}/dashboard`, {
        method: 'GET',
        query: context.query,
        headers: context.headers,
      })
    },

    // 3. Stock Levels, Low Stock & Valuation
    getStockLevels: (
      params: { branch_id?: string | number; product_id?: string | number; business_id?: string | number; skip?: number; limit?: number } = {},
    ) => {
      const context = getBusinessContext(params.business_id)
      return api(`${base}/stock-levels`, {
        method: 'GET',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },

    getLowStock: (branchOrParams?: string | number | Record<string, any>) => {
      const params =
        typeof branchOrParams === 'object' && branchOrParams !== null
          ? branchOrParams
          : branchOrParams
            ? { branch_id: branchOrParams }
            : {}
      const context = getBusinessContext(params.business_id)
      return api(`${base}/low-stock`, {
        method: 'GET',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },

    getValuation,
    getInventoryValuation: getValuation,

    // 4. Single & Bulk Stock Adjustments + Audit Trail
    adjustStock: (payload: BulkAdjustItem & Record<string, any>) => {
      const context = getBusinessContext(payload.business_id)
      return api(`${base}/adjust-stock`, {
        method: 'POST',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },

    bulkAdjustStock: (items: BulkAdjustItem[], businessId?: string | number | null) => {
      const context = getBusinessContext(businessId)
      return api(`${base}/bulk-adjust-stock`, {
        method: 'POST',
        body: { items },
        query: context.query,
        headers: context.headers,
      })
    },

    getAdjustments: (
      params: { product_id?: string | number; branch_id?: string | number; adjustment_type?: string; business_id?: string | number; skip?: number; limit?: number } = {},
    ) => {
      const context = getBusinessContext(params.business_id)
      return api(`${base}/adjustments`, {
        method: 'GET',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },

    // 5. Suppliers
    listSuppliers,
    getSuppliers: listSuppliers,
    getSupplier: (supplierId: string | number, params: any = {}) => {
      const context = getBusinessContext(params.business_id)
      return api(`${base}/suppliers/${supplierId}`, {
        method: 'GET',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },
    createSupplier: (payload: any) => {
      const context = getBusinessContext(payload?.business_id)
      return api(`${base}/suppliers`, {
        method: 'POST',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },
    updateSupplier: (supplierId: string | number, payload: any) => {
      const context = getBusinessContext(payload?.business_id)
      return api(`${base}/suppliers/${supplierId}`, {
        method: 'PUT',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },
    deleteSupplier: (supplierId: string | number, params: any = {}) => {
      const context = getBusinessContext(params.business_id)
      return api(`${base}/suppliers/${supplierId}`, {
        method: 'DELETE',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },

    // 6. Purchase Orders
    listPurchaseOrders,
    getPurchaseOrders: listPurchaseOrders,
    getPurchaseOrder,
    getPurchaseOrderDetails: getPurchaseOrder,
    createPurchaseOrder: (payload: any) => {
      const context = getBusinessContext(payload?.business_id)
      return api(`${base}/purchase-orders`, {
        method: 'POST',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },
    updatePurchaseOrder: (poId: string | number, payload: any) => {
      const context = getBusinessContext(payload?.business_id)
      return api(`${base}/purchase-orders/${poId}`, {
        method: 'PUT',
        body: payload,
        query: context.query,
        headers: context.headers,
      })
    },
    deletePurchaseOrder: (poId: string | number, params: any = {}) => {
      const context = getBusinessContext(params.business_id)
      return api(`${base}/purchase-orders/${poId}`, {
        method: 'DELETE',
        query: { ...context.query, ...params },
        headers: context.headers,
      })
    },

    // 7. Inter-Branch Transfers
    listTransfers,
    getStockTransfers: listTransfers,
    createTransfer,
    createStockTransfer: createTransfer,
  }
}
