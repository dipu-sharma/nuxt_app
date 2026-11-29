// src/composables/useErpInventory.ts
import { ref, computed } from 'vue'
import { toast } from 'vue3-toastify'
import { useInventory, type BulkAdjustItem } from './useInventory'

export interface ErpTabItem {
  key: string
  label: string
  moduleKey?: string
}

export const DEFAULT_ERP_TABS: ErpTabItem[] = [
  { key: 'suppliers', label: 'Suppliers', moduleKey: 'suppliers' },
  { key: 'orders', label: 'Purchase Orders', moduleKey: 'purchase_orders' },
  { key: 'stock', label: 'Stock Adjustment', moduleKey: 'stock_levels' },
  { key: 'transfers', label: 'Stock Transfers', moduleKey: 'stock_transfers' },
  { key: 'levels', label: 'Stock Levels', moduleKey: 'stock_levels' },
  { key: 'valuation', label: 'Valuation', moduleKey: 'valuation' },
  { key: 'audit', label: 'Audit Trail', moduleKey: 'adjustments' },
]

const MODULE_KEY_TO_TAB: Record<string, string> = {
  suppliers: 'suppliers',
  purchase_orders: 'orders',
  orders: 'orders',
  stock_adjustment: 'stock',
  stock: 'stock',
  stock_transfers: 'transfers',
  transfers: 'transfers',
  stock_levels: 'levels',
  levels: 'levels',
  valuation: 'valuation',
  reports: 'valuation',
  adjustments: 'audit',
  audit: 'audit',
}

const DEFAULT_CONFIG_SETTINGS = {
  default_low_stock_threshold: 10,
  allow_negative_stock: false,
  auto_deduct_on_order: true,
  enable_low_stock_alerts: true,
  enable_purchase_orders: true,
  enable_stock_transfers: true,
}

export const isForbiddenError = (err: any): boolean => {
  const status = err?.status || err?.statusCode || err?.response?.status || err?.data?.status_code
  return status === 403
}

export const useErpInventory = (getBusinessId?: () => string | number | null | undefined) => {
  const { getFeatures, getDashboard, updateConfig, bulkAdjustStock } = useInventory()

  const features = ref<any>(null)
  const erpDashboard = ref<any>(null)
  const loadingErp = ref(false)
  const savingConfig = ref(false)
  const submittingBulk = ref(false)

  const erpDisabledError = ref<string | null>(null)
  const tabDisabledError = ref<string | null>(null)

  const configModalOpen = ref(false)
  const configForm = ref<Record<string, any>>({ ...DEFAULT_CONFIG_SETTINGS })

  const bulkModalOpen = ref(false)
  const bulkRows = ref<BulkAdjustItem[]>([
    { product_id: '', branch_id: '', quantity: 0, reason: '' },
  ])
  const bulkResult = ref<any>(null)

  const resolveBusinessId = () => (getBusinessId ? getBusinessId() : undefined)

  const enabledModules = computed(() =>
    (features.value?.modules || []).filter((m: any) => m?.enabled === true),
  )

  const canDo = (moduleKey: string, action: string): boolean => {
    if (!features.value) return true

    const modules = features.value?.modules || []
    const mod = modules.find(
      (m: any) =>
        m.key === moduleKey ||
        (moduleKey === 'valuation' && m.key === 'reports') ||
        (moduleKey === 'adjustments' && m.key === 'audit'),
    )
    if (mod) {
      if (!mod.enabled) return false
      if (!Array.isArray(mod.actions)) return true
      if (mod.actions.includes(action)) return true
      // Treat update/edit and remove/delete interchangeably when manifests vary
      if (action === 'edit' && (mod.actions.includes('update') || mod.actions.includes('manage'))) return true
      if (action === 'delete' && (mod.actions.includes('remove') || mod.actions.includes('manage'))) return true
      return false
    }

    const caps = features.value?.capabilities || {}
    const perms = features.value?.permissions || {}

    if (moduleKey === 'suppliers') {
      if (caps.enable_suppliers === false) return false
      return action === 'view' ? true : perms.can_manage_suppliers !== false
    }
    if (moduleKey === 'purchase_orders') {
      if (caps.enable_purchase_orders === false) return false
      if (action === 'create') return perms.can_create_purchase_order !== false
      return perms.can_manage_inventory !== false
    }
    if (moduleKey === 'stock_transfers') {
      if (caps.enable_stock_transfers === false) return false
      if (action === 'create') return perms.can_transfer_stock !== false
      return true
    }
    if (moduleKey === 'stock_levels') {
      if (caps.enable_inventory === false) return false
      if (action === 'adjust' || action === 'bulk_adjust') return perms.can_adjust_stock !== false
      return true
    }
    if (moduleKey === 'valuation') {
      if (caps.enable_reports === false) return false
      return perms.can_view_reports !== false
    }

    return true
  }

  const visibleTabs = computed<ErpTabItem[]>(() => {
    const mods = enabledModules.value
    if (!features.value || !Array.isArray(features.value?.modules) || mods.length === 0) {
      if (erpDisabledError.value) return []
      return DEFAULT_ERP_TABS
    }

    const result: ErpTabItem[] = []
    const seen = new Set<string>()

    for (const mod of mods) {
      const tabKey = MODULE_KEY_TO_TAB[mod.key] || mod.key
      if (!seen.has(tabKey)) {
        seen.add(tabKey)
        const fallback = DEFAULT_ERP_TABS.find((t) => t.key === tabKey)
        result.push({
          key: tabKey,
          label: mod.label || fallback?.label || mod.key,
          moduleKey: mod.key,
        })
      }
    }

    // Ensure manual stock adjustment tab is available if stock_levels allows adjust/bulk_adjust
    if (!seen.has('stock') && (canDo('stock_levels', 'adjust') || canDo('stock_levels', 'bulk_adjust'))) {
      result.push({ key: 'stock', label: 'Stock Adjustment', moduleKey: 'stock_levels' })
      seen.add('stock')
    }

    return result.length > 0 ? result : DEFAULT_ERP_TABS
  })

  const syncConfigFromFeatures = () => {
    const settings = features.value?.settings || {}
    configForm.value = {
      default_low_stock_threshold: settings.default_low_stock_threshold ?? 10,
      allow_negative_stock: Boolean(settings.allow_negative_stock),
      auto_deduct_on_order: settings.auto_deduct_on_order ?? true,
      enable_low_stock_alerts: settings.enable_low_stock_alerts ?? true,
      enable_purchase_orders: settings.enable_purchase_orders ?? true,
      enable_stock_transfers: settings.enable_stock_transfers ?? true,
    }
  }

  const loadErpContext = async () => {
    loadingErp.value = true
    erpDisabledError.value = null
    const bizId = resolveBusinessId()

    const featPromise = getFeatures(bizId, { silent: true })
      .then((featRes) => {
        features.value = featRes?.data || featRes || null
        syncConfigFromFeatures()
      })
      .catch((err) => {
        if (isForbiddenError(err)) {
          erpDisabledError.value =
            err?.data?.message || 'Module disabled by admin/business settings'
          features.value = null
        }
      })

    const dashPromise = getDashboard(bizId)
      .then((dashRes) => {
        const dashData = dashRes?.data || dashRes || null
        erpDashboard.value = dashData
        if (!features.value && dashData?.features) {
          features.value = dashData.features
          syncConfigFromFeatures()
        }
      })
      .catch((err) => {
        if (isForbiddenError(err) && !erpDisabledError.value) {
          erpDisabledError.value =
            err?.data?.message || 'Module disabled by admin/business settings'
        }
      })

    try {
      await Promise.allSettled([featPromise, dashPromise])
    } finally {
      loadingErp.value = false
    }
  }

  const openConfigModal = () => {
    syncConfigFromFeatures()
    configModalOpen.value = true
  }

  const saveConfig = async (onUpdated?: () => void) => {
    savingConfig.value = true
    try {
      const bizId = resolveBusinessId()
      await updateConfig(
        {
          ...configForm.value,
          default_low_stock_threshold: Number(configForm.value.default_low_stock_threshold) || 0,
        },
        bizId,
      )
      toast.success('Inventory ERP settings updated')
      configModalOpen.value = false
      await loadErpContext()
      onUpdated?.()
    } catch (err: any) {
      if (isForbiddenError(err)) {
        toast.warning('Module disabled or permission denied by admin/business settings')
      } else {
        toast.error(err?.data?.message || 'Failed to update ERP settings')
      }
    } finally {
      savingConfig.value = false
    }
  }

  const openBulkModal = (prefillItems?: BulkAdjustItem[]) => {
    bulkResult.value = null
    if (prefillItems && prefillItems.length > 0) {
      bulkRows.value = prefillItems.map((row) => ({ ...row }))
    } else {
      bulkRows.value = [{ product_id: '', branch_id: '', quantity: 0, reason: 'Cycle count' }]
    }
    bulkModalOpen.value = true
  }

  const addBulkRow = () => {
    bulkRows.value.push({ product_id: '', branch_id: '', quantity: 0, reason: 'Cycle count' })
  }

  const removeBulkRow = (index: number) => {
    if (bulkRows.value.length > 1) {
      bulkRows.value.splice(index, 1)
    }
  }

  const submitBulkAdjust = async (onSuccess?: () => void) => {
    const cleanItems: BulkAdjustItem[] = bulkRows.value
      .filter((r) => r.product_id !== '' && r.product_id !== null && Number(r.quantity) !== 0)
      .map((r) => ({
        product_id: r.product_id,
        quantity: Number(r.quantity),
        ...(r.branch_id ? { branch_id: r.branch_id } : {}),
        ...(r.reason ? { reason: r.reason } : {}),
      }))

    if (cleanItems.length === 0) {
      toast.error('Add at least one product with a non-zero quantity')
      return
    }

    submittingBulk.value = true
    try {
      const bizId = resolveBusinessId()
      const res = await bulkAdjustStock(cleanItems, bizId)
      const data = res?.data || res || {}
      bulkResult.value = data
      const processed = data.processed ?? cleanItems.length
      const succeeded = data.succeeded ?? processed
      const failed = data.failed ?? 0
      toast.success(`Bulk adjustment complete: ${succeeded}/${processed} succeeded${failed ? `, ${failed} failed` : ''}`)
      await loadErpContext()
      onSuccess?.()
    } catch (err: any) {
      if (isForbiddenError(err)) {
        toast.warning('Module disabled by admin/business settings')
      } else {
        toast.error(err?.data?.message || 'Bulk stock adjustment failed')
      }
    } finally {
      submittingBulk.value = false
    }
  }

  const handleTabApiError = (err: any) => {
    if (isForbiddenError(err)) {
      tabDisabledError.value =
        err?.data?.message || 'Module disabled by admin/business settings'
    } else {
      console.error(err)
    }
    return null
  }

  return {
    features,
    erpDashboard,
    loadingErp,
    savingConfig,
    submittingBulk,
    erpDisabledError,
    tabDisabledError,
    enabledModules,
    visibleTabs,
    canDo,
    configModalOpen,
    configForm,
    openConfigModal,
    saveConfig,
    bulkModalOpen,
    bulkRows,
    bulkResult,
    openBulkModal,
    addBulkRow,
    removeBulkRow,
    submitBulkAdjust,
    loadErpContext,
    handleTabApiError,
  }
}
