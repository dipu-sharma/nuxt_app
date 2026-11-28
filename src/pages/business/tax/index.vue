<template>
  <div class="p-6 w-full" style="color: rgb(var(--color-text))">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <span>🧾</span>
          <span>Tax Configuration & GST Rates</span>
        </h1>
        <p class="text-slate-500 text-sm mt-1">Configure and manage tax brackets, GST percentages, and default rates for your business</p>
      </div>
      <v-btn color="primary" prepend-icon="mdi:plus" rounded="lg" @click="dialog = true">Add Tax Rate</v-btn>
    </div>

    <v-progress-circular v-if="loading" indeterminate color="primary" class="d-flex mx-auto my-16" />

    <div v-else class="space-y-6">
      <!-- Tax Rates Card & Table -->
      <div class="rounded-2xl shadow-sm overflow-hidden" style="background-color: rgb(var(--color-card)); border: 1px solid rgb(var(--color-border))">
        <div class="p-4 border-b flex items-center justify-between" style="border-color: rgb(var(--color-border))">
          <div class="flex items-center gap-2">
            <Icon name="mdi:receipt-text-check-outline" class="w-5 h-5 text-indigo-600" />
            <span class="font-bold text-base">Active Business Tax Rates</span>
          </div>
          <span class="text-xs px-2.5 py-1 rounded-full font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {{ taxRates.length }} {{ taxRates.length === 1 ? 'Rule' : 'Rules' }} Configured
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="text-xs uppercase font-semibold opacity-70" style="background-color: rgb(var(--color-background))">
              <tr>
                <th class="px-6 py-3.5">Tax Name</th>
                <th class="px-6 py-3.5">Rate Percentage</th>
                <th class="px-6 py-3.5">Default Application</th>
                <th class="px-6 py-3.5 text-right">Tax ID</th>
              </tr>
            </thead>
            <tbody class="divide-y" style="border-color: rgb(var(--color-border))">
              <tr v-for="rate in taxRates" :key="rate.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                <td class="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>{{ rate.name }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {{ rate.rate }}%
                  </span>
                </td>
                <td class="px-6 py-4">
                  <v-chip v-if="rate.is_default" color="success" size="x-small" variant="flat" class="font-semibold">
                    <Icon name="mdi:check-circle" class="mr-1 w-3.5 h-3.5" />
                    Default
                  </v-chip>
                  <span v-else class="text-xs opacity-40">—</span>
                </td>
                <td class="px-6 py-4 text-right font-mono text-xs opacity-60">#{{ rate.id }}</td>
              </tr>
              <tr v-if="taxRates.length === 0">
                <td colspan="4" class="text-center py-12 text-slate-400">
                  <Icon name="mdi:receipt-text-outline" class="w-12 h-12 mx-auto mb-2 opacity-40" />
                  <p>No tax rates configured yet. Click "Add Tax Rate" to get started.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Add Tax Rate Dialog -->
    <v-dialog v-model="dialog" max-width="500">
      <v-card rounded="xl" class="pa-6">
        <h2 class="text-xl font-bold mb-4 flex items-center gap-2">
          <Icon name="mdi:plus-circle" class="w-6 h-6 text-indigo-600" />
          <span>Add Tax Rate</span>
        </h2>
        <v-form @submit.prevent="save">
          <v-text-field v-model="form.name" label="Tax Name (e.g. GST 18%, VAT 5%) *" variant="outlined" rounded="lg" class="mb-3"
            :rules="[isRequired]" placeholder="e.g. GST 18%" />
          
          <v-text-field v-model.number="form.rate" label="Rate Percentage (%) *" type="number" step="0.01" variant="outlined" rounded="lg" suffix="%" class="mb-3"
            :rules="[isNonNegative]" placeholder="18" />

          <v-switch v-model="form.is_default" label="Set as Default Store Tax Rate" color="primary" class="mb-4" />

          <div class="flex gap-3 justify-end">
            <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
            <v-btn color="primary" type="submit" :loading="saving">Create Tax Rate</v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { toast } from 'vue3-toastify'
import { useTax } from '~/composables/useTax'

definePageMeta({ title: 'Tax Configuration', middleware: ['auth-role'], layout: 'admin', role: ['BUSINESS_OWNER', 'BUSINESS_MEMBER'] })

const isRequired = (v) => !!v || 'This field is required'
const isNonNegative = (v) => (v !== '' && Number(v) >= 0) || 'Rate must be a non-negative number'

const loading = ref(false)
const saving = ref(false)
const dialog = ref(false)
const taxRates = ref([])
const form = ref({ name: '', rate: 18, is_default: false })

const fetchRates = async () => {
  loading.value = true
  try {
    const { getTaxRates } = useTax()
    const res = await getTaxRates()
    taxRates.value = res?.data?.items || res?.data || []
  } catch {
    toast.error('Failed to load tax rates')
  } finally {
    loading.value = false
  }
}

const save = async () => {
  if (!form.value.name || form.value.rate === '') return toast.error('Name and rate are required')
  saving.value = true
  try {
    const { createTaxRate } = useTax()
    await createTaxRate({
      name: form.value.name.trim(),
      rate: Number(form.value.rate),
      is_default: form.value.is_default
    })
    toast.success('Tax rate created successfully')
    dialog.value = false
    form.value = { name: '', rate: 18, is_default: false }
    fetchRates()
  } catch (err) {
    toast.error(err?.data?.message || err?.message || 'Failed to create tax rate')
  } finally {
    saving.value = false
  }
}

onMounted(fetchRates)
</script>
