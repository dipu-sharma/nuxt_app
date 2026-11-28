<template>
  <div class="p-6 w-full" style="color: rgb(var(--color-text))">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <span>🚚</span>
          <span>Shipping & Delivery Zones</span>
        </h1>
        <p class="text-sm opacity-60 mt-1">Configure geographic shipping zones, hyperlocal delivery areas, and courier rates</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi:plus" rounded="lg" @click="openCreate">Add Shipping Zone</v-btn>
    </div>

    <v-progress-circular v-if="loading" indeterminate color="primary" class="d-flex mx-auto my-16" />

    <v-row v-else>
      <v-col v-for="zone in zones" :key="zone.id" cols="12" lg="6">
        <v-card rounded="xl" class="pa-5 h-full flex flex-col justify-between shadow-sm" style="border: 1px solid rgb(var(--color-border)); background: rgb(var(--color-card));">
          <div>
            <div class="flex justify-between items-start mb-3">
              <div class="space-y-1 pr-2">
                <h3 class="font-bold text-lg flex items-center gap-2">
                  <Icon name="mdi:map-marker-radius-outline" class="text-blue-600 w-5 h-5 flex-shrink-0" />
                  <span>{{ zone.name }}</span>
                </h3>
                <div class="flex flex-wrap items-center gap-1.5 pt-1">
                  <span class="text-xs font-semibold opacity-60">Countries:</span>
                  <v-chip v-for="c in zone.countries" :key="c" size="x-small" color="primary" variant="flat">{{ c }}</v-chip>
                  <span v-if="!zone.countries?.length" class="text-xs opacity-50">Global / Rest of World</span>
                </div>
                <div v-if="zone.states?.length" class="flex flex-wrap items-center gap-1.5 pt-1">
                  <span class="text-xs font-semibold opacity-60">States:</span>
                  <v-chip v-for="s in zone.states" :key="s" size="x-small" color="info" variant="outlined">{{ s }}</v-chip>
                </div>
                <div v-if="zone.zip_codes?.length" class="flex flex-wrap items-center gap-1.5 pt-1">
                  <span class="text-xs font-semibold opacity-60">PIN / Zip:</span>
                  <span class="text-xs opacity-75 font-mono">{{ zone.zip_codes.join(', ') }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1 flex-shrink-0">
                <v-btn icon size="small" variant="text" color="primary" @click="openEdit(zone)" title="Edit Zone">
                  <Icon name="mdi:pencil-outline" class="w-5 h-5 text-indigo-600" />
                </v-btn>
                <v-btn icon size="small" variant="text" color="error" @click="confirmDelete(zone)" title="Delete Zone">
                  <Icon name="mdi:trash-can-outline" class="w-5 h-5 text-red-500" />
                </v-btn>
              </div>
            </div>

            <!-- Nested Shipping Methods -->
            <div class="mt-4 pt-3 border-t" style="border-color: rgb(var(--color-border))">
              <h4 class="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">Configured Shipping Methods & Rates</h4>
              <div v-if="!zone.methods?.length" class="text-xs opacity-50 py-2">No shipping methods configured in this zone.</div>
              <div v-else class="space-y-2.5">
                <div v-for="method in zone.methods" :key="method.id" 
                  class="p-3 rounded-xl text-sm"
                  style="background-color: rgb(var(--color-background)); border: 1px solid rgb(var(--color-border))">
                  <div class="flex items-center justify-between mb-1">
                    <span class="font-semibold text-sm flex items-center gap-1.5">
                      <Icon :name="method.type === 'express' ? 'mdi:lightning-bolt' : 'mdi:truck-fast-outline'" class="w-4 h-4 text-amber-500" />
                      {{ method.name }}
                    </span>
                    <v-chip size="x-small" :color="method.type === 'express' ? 'warning' : 'secondary'" variant="tonal" class="uppercase text-[10px] font-bold">
                      {{ method.type }}
                    </v-chip>
                  </div>
                  <div class="flex flex-wrap gap-2 text-xs opacity-75 mt-1">
                    <span v-for="rate in method.rates" :key="rate.id" class="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                      🏷️ {{ rate.name }}: <strong class="text-indigo-600 dark:text-indigo-400">₹{{ rate.rate }}</strong>
                      <span v-if="rate.min_order_value" class="text-[10px] opacity-60">(Min: ₹{{ rate.min_order_value }})</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </v-card>
      </v-col>

      <v-col v-if="!loading && !zones.length" cols="12">
        <div class="text-center py-16 text-slate-400">
          <Icon name="mdi:truck-outline" class="w-16 h-16 mx-auto mb-3" />
          <p>No shipping zones configured yet.</p>
        </div>
      </v-col>
    </v-row>

    <!-- Create / Edit Dialog -->
    <v-dialog v-model="dialog" max-width="640">
      <v-card rounded="xl" class="pa-6">
        <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
          <Icon :name="editingItem ? 'mdi:pencil' : 'mdi:plus-circle'" class="w-6 h-6 text-indigo-600" />
          <span>{{ editingItem ? 'Edit Shipping Zone' : 'Add Shipping Zone' }}</span>
        </h2>
        <v-form @submit.prevent="save">
          <v-text-field v-model="form.name" label="Zone Name (e.g. Mumbai Metro, Domestic All India) *" variant="outlined" rounded="lg" class="mb-3"
            :rules="[isRequired]" />
          
          <v-text-field v-model="form.countries" label="Countries (comma separated, e.g. IN, US)" variant="outlined" rounded="lg" class="mb-3"
            hint="Leave empty for rest of the world" persistent-hint />

          <v-text-field v-model="form.states" label="States (comma separated, e.g. MH, DL, KA)" variant="outlined" rounded="lg" class="mb-3" />

          <v-text-field v-model="form.zip_codes" label="Zip / PIN Codes (comma separated)" variant="outlined" rounded="lg" class="mb-4" />

          <div class="p-4 rounded-xl mb-4" style="background-color: rgb(var(--color-background)); border: 1px solid rgb(var(--color-border))">
            <h3 class="text-sm font-bold mb-3 flex items-center gap-1.5">
              <Icon name="mdi:truck-outline" class="w-4 h-4 text-indigo-600" />
              <span>Primary Shipping Method & Rate</span>
            </h3>
            
            <v-text-field v-model="form.methodName" label="Method Name (e.g. 10-15 Min Rapid Express, Standard Ground)" variant="outlined" rounded="lg" class="mb-3" />
            
            <v-select v-model="form.methodType" :items="['standard', 'express', 'overnight']" label="Method Type" variant="outlined" rounded="lg" class="mb-3" />
            
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="form.rateName" label="Rate Label (e.g., Flat Delivery Fee)" variant="outlined" rounded="lg" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model.number="form.rate" label="Price (₹)" type="number" prefix="₹" variant="outlined" rounded="lg" />
              </v-col>
            </v-row>
          </div>

          <div class="flex gap-3 justify-end mt-4">
            <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
            <v-btn color="primary" type="submit" :loading="saving">
              {{ editingItem ? 'Update Zone' : 'Create Zone' }}
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="380">
      <v-card rounded="xl" class="pa-6 text-center">
        <Icon name="mdi:map-marker-remove-outline" class="w-14 h-14 text-red-500 mx-auto mb-3" />
        <h3 class="font-bold text-lg mb-2">Delete Shipping Zone?</h3>
        <p class="text-slate-500 mb-5">Are you sure you want to delete zone <strong>{{ deletingItem?.name }}</strong>?</p>
        <div class="flex gap-3 justify-center">
          <v-btn variant="outlined" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="doDelete">Delete</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { toast } from 'vue3-toastify'
import { useShipping } from '~/composables/useShipping'

definePageMeta({ title: 'Shipping Zones', middleware: ['auth-role'], layout: 'admin', role: ['BUSINESS_OWNER', 'BUSINESS_MEMBER'] })

const isRequired = (v) => !!v || 'This field is required'

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const dialog = ref(false)
const deleteDialog = ref(false)
const deletingItem = ref(null)
const editingItem = ref(null)
const zones = ref([])

const form = ref({
  name: '',
  countries: '',
  states: '',
  zip_codes: '',
  methodName: 'Standard Shipping',
  methodType: 'standard',
  rateName: 'Flat Rate',
  rate: 100
})

const fetch = async () => {
  loading.value = true
  try {
    const { getShippingZones } = useShipping()
    const res = await getShippingZones()
    const d = res?.data
    zones.value = Array.isArray(d) ? d : (d?.items || [])
  } catch {
    toast.error('Failed to load shipping zones')
  } finally {
    loading.value = false
  }
}

const openCreate = () => {
  editingItem.value = null
  form.value = {
    name: '',
    countries: '',
    states: '',
    zip_codes: '',
    methodName: 'Standard Shipping',
    methodType: 'standard',
    rateName: 'Flat Rate',
    rate: 100
  }
  dialog.value = true
}

const openEdit = (zone) => {
  editingItem.value = zone
  const firstMethod = zone.methods?.[0]
  const firstRate = firstMethod?.rates?.[0]
  form.value = {
    name: zone.name || '',
    countries: Array.isArray(zone.countries) ? zone.countries.join(', ') : (zone.countries || ''),
    states: Array.isArray(zone.states) ? zone.states.join(', ') : (zone.states || ''),
    zip_codes: Array.isArray(zone.zip_codes) ? zone.zip_codes.join(', ') : (zone.zip_codes || ''),
    methodName: firstMethod?.name || 'Standard Shipping',
    methodType: firstMethod?.type || 'standard',
    rateName: firstRate?.name || 'Flat Rate',
    rate: firstRate?.rate !== undefined ? firstRate.rate : 100
  }
  dialog.value = true
}

const save = async () => {
  if (!form.value.name) return toast.error('Zone Name is required')
  saving.value = true
  try {
    const { createShippingZone, updateShippingZone } = useShipping()
    
    const parseCSV = (str) => str ? str.split(',').map(s => s.trim()).filter(Boolean) : []
    
    const payload = {
      name: form.value.name,
      countries: parseCSV(form.value.countries),
      states: parseCSV(form.value.states),
      zip_codes: parseCSV(form.value.zip_codes),
      methods: [
        {
          name: form.value.methodName || 'Standard Shipping',
          type: form.value.methodType || 'standard',
          rates: [
            {
              name: form.value.rateName || 'Standard Rate',
              rate: Number(form.value.rate || 0)
            }
          ]
        }
      ]
    }
    
    if (editingItem.value) {
      await updateShippingZone(editingItem.value.id, payload)
      toast.success('Shipping zone updated successfully')
    } else {
      await createShippingZone(payload)
      toast.success('Shipping zone created successfully')
    }
    dialog.value = false
    fetch()
  } catch (err) {
    toast.error(err?.data?.message || err?.message || 'Failed to save shipping zone')
  } finally {
    saving.value = false
  }
}

const confirmDelete = (item) => {
  deletingItem.value = item
  deleteDialog.value = true
}

const doDelete = async () => {
  deleting.value = true
  try {
    const { deleteShippingZone } = useShipping()
    await deleteShippingZone(deletingItem.value.id)
    toast.success('Shipping zone deleted')
    deleteDialog.value = false
    fetch()
  } catch {
    toast.error('Failed to delete shipping zone')
  } finally {
    deleting.value = false
  }
}

onMounted(fetch)
</script>
