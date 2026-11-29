<template>
	<div>
		<!-- 403 Module Disabled Banner -->
		<div
			v-if="disabledMessage"
			class="mb-6 p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center gap-3"
		>
			<Icon name="mdi:shield-lock-outline" class="w-5 h-5 shrink-0" />
			<div>
				<p class="text-sm font-bold">Module disabled by admin/business settings</p>
				<p v-if="disabledMessage !== 'Module disabled by admin/business settings'" class="text-xs opacity-80">
					{{ disabledMessage }}
				</p>
			</div>
		</div>

		<!-- ERP Dashboard Summary Cards -->
		<div v-if="summary" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Products</p>
				<p class="text-2xl font-black text-text">{{ summary.total_products ?? 0 }}</p>
				<p class="text-[11px] opacity-60 mt-1">{{ summary.total_stock_units ?? 0 }} total units</p>
			</div>

			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Low Stock</p>
				<p
					class="text-2xl font-black"
					:class="(summary.low_stock_count ?? 0) > 0 ? 'text-amber-500' : 'text-emerald-500'"
				>
					{{ summary.low_stock_count ?? 0 }}
				</p>
				<p class="text-[11px] opacity-60 mt-1">Threshold ≤ {{ summary.low_stock_threshold ?? 10 }}</p>
			</div>

			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Pending POs</p>
				<p class="text-2xl font-black text-primary">{{ summary.pending_purchase_orders ?? 0 }}</p>
				<p class="text-[11px] opacity-60 mt-1">{{ summary.total_suppliers ?? 0 }} suppliers</p>
			</div>

			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Transfers</p>
				<p class="text-2xl font-black text-indigo-500">{{ summary.pending_transfers ?? 0 }}</p>
				<p class="text-[11px] opacity-60 mt-1">Pending movement</p>
			</div>

			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Cost Value</p>
				<p class="text-xl font-black text-primary">
					₹{{ Number(summary.total_value_at_cost ?? 0).toLocaleString('en-IN') }}
				</p>
				<p class="text-[11px] opacity-60 mt-1">At cost price</p>
			</div>

			<div
				class="p-4 rounded-2xl bg-card border border-border shadow-sm"
				style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
			>
				<p class="text-[10px] font-bold uppercase tracking-widest opacity-55 mb-1">Retail Value</p>
				<p class="text-xl font-black text-emerald-500">
					₹{{ Number(summary.total_value_at_selling ?? 0).toLocaleString('en-IN') }}
				</p>
				<p class="text-[11px] opacity-60 mt-1">At selling price</p>
			</div>
		</div>

		<!-- ERP Config Modal -->
		<v-dialog v-model="configOpen" max-width="520" transition="dialog-bottom-transition">
			<v-card
				class="rounded-[2rem] bg-card border-0 shadow-2xl overflow-hidden"
				style="background-color: rgb(var(--color-card)); color: rgb(var(--color-text))"
			>
				<div class="px-8 py-7">
					<div class="flex items-center justify-between border-b border-border pb-3 mb-5"
						style="border-color: rgb(var(--color-border))">
						<div>
							<h2 class="text-xl font-bold">Inventory ERP Settings</h2>
							<p class="text-xs opacity-60 mt-0.5">Configure dynamic inventory capabilities & stock rules</p>
						</div>
						<v-btn icon variant="text" size="small" @click="configOpen = false">
							<Icon name="mdi:close" class="w-5 h-5" />
						</v-btn>
					</div>

					<form @submit.prevent="$emit('save-config')" class="space-y-4">
						<div>
							<label class="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1.5">
								Default Low Stock Threshold
							</label>
							<input
								v-model.number="configForm.default_low_stock_threshold"
								type="number"
								min="0"
								max="100000"
								class="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-text"
							/>
						</div>

						<div class="space-y-2.5 pt-1">
							<label class="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 cursor-pointer">
								<div>
									<p class="text-sm font-semibold">Allow Negative Stock</p>
									<p class="text-xs opacity-60">Permit orders or adjustments below 0 units</p>
								</div>
								<input v-model="configForm.allow_negative_stock" type="checkbox" class="w-4 h-4 accent-primary cursor-pointer" />
							</label>

							<label class="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 cursor-pointer">
								<div>
									<p class="text-sm font-semibold">Auto-Deduct on Order</p>
									<p class="text-xs opacity-60">Automatically reserve/deduct stock when orders are placed</p>
								</div>
								<input v-model="configForm.auto_deduct_on_order" type="checkbox" class="w-4 h-4 accent-primary cursor-pointer" />
							</label>

							<label class="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 cursor-pointer">
								<div>
									<p class="text-sm font-semibold">Low Stock Alerts</p>
									<p class="text-xs opacity-60">Trigger low-stock notifications and warnings</p>
								</div>
								<input v-model="configForm.enable_low_stock_alerts" type="checkbox" class="w-4 h-4 accent-primary cursor-pointer" />
							</label>

							<label class="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 cursor-pointer">
								<div>
									<p class="text-sm font-semibold">Purchase Orders Module</p>
									<p class="text-xs opacity-60">Enable supplier purchase orders workflow</p>
								</div>
								<input v-model="configForm.enable_purchase_orders" type="checkbox" class="w-4 h-4 accent-primary cursor-pointer" />
							</label>

							<label class="flex items-center justify-between p-3 rounded-xl bg-secondary/20 border border-border/50 cursor-pointer">
								<div>
									<p class="text-sm font-semibold">Stock Transfers Module</p>
									<p class="text-xs opacity-60">Enable inter-branch inventory transfers</p>
								</div>
								<input v-model="configForm.enable_stock_transfers" type="checkbox" class="w-4 h-4 accent-primary cursor-pointer" />
							</label>
						</div>

						<div class="flex gap-3 pt-4 border-t border-border" style="border-color: rgb(var(--color-border))">
							<v-btn variant="text" rounded="pill" class="flex-1 text-none" @click="configOpen = false">
								Cancel
							</v-btn>
							<v-btn color="primary" variant="flat" rounded="pill" class="flex-1 text-none text-white" :loading="savingConfig" type="submit">
								Save Settings
							</v-btn>
						</div>
					</form>
				</div>
			</v-card>
		</v-dialog>

		<!-- Bulk Cycle Count / Bulk Adjust Modal -->
		<v-dialog v-model="bulkOpen" max-width="760" transition="dialog-bottom-transition">
			<v-card
				class="rounded-[2rem] bg-card border-0 shadow-2xl overflow-hidden"
				style="background-color: rgb(var(--color-card)); color: rgb(var(--color-text))"
			>
				<div class="px-8 py-7">
					<div class="flex items-center justify-between border-b border-border pb-3 mb-5"
						style="border-color: rgb(var(--color-border))">
						<div>
							<h2 class="text-xl font-bold">Bulk Cycle Count / Stock Adjustment</h2>
							<p class="text-xs opacity-60 mt-0.5">Adjust multiple products at once using positive or negative delta quantities</p>
						</div>
						<v-btn icon variant="text" size="small" @click="bulkOpen = false">
							<Icon name="mdi:close" class="w-5 h-5" />
						</v-btn>
					</div>

					<form @submit.prevent="$emit('submit-bulk')" class="space-y-4">
						<div class="max-h-[50vh] overflow-y-auto space-y-3 pr-1">
							<div
								v-for="(row, idx) in bulkRows"
								:key="idx"
								class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-2xl bg-secondary/20 border border-border/50"
							>
								<div class="sm:col-span-4">
									<label class="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Product *</label>
									<select
										v-model="row.product_id"
										required
										class="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs text-text"
									>
										<option value="" disabled>Select Product</option>
										<option v-for="p in products" :key="p.id || p.product_id" :value="p.product_id || String(p.id)">
											{{ p.product_name || p.name || `Product #${p.id}` }}
										</option>
									</select>
								</div>
								<div class="sm:col-span-3">
									<label class="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Branch</label>
									<select
										v-model="row.branch_id"
										class="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs text-text"
									>
										<option value="">Default / Auto</option>
										<option v-for="b in branches" :key="b.id || b.branch_id" :value="b.branch_id || String(b.id)">
											{{ b.name || b.branch_name || `Branch #${b.id}` }}
										</option>
									</select>
								</div>
								<div class="sm:col-span-2">
									<label class="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Δ Qty *</label>
									<input
										v-model.number="row.quantity"
										type="number"
										required
										placeholder="+/- 5"
										class="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs text-text"
									/>
								</div>
								<div class="sm:col-span-2">
									<label class="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Reason</label>
									<input
										v-model="row.reason"
										type="text"
										placeholder="Cycle count"
										class="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs text-text"
									/>
								</div>
								<div class="sm:col-span-1 flex justify-end">
									<v-btn icon size="small" variant="text" color="error" :disabled="bulkRows.length === 1" @click="$emit('remove-bulk-row', idx)">
										<Icon name="mdi:trash-can-outline" class="w-4 h-4" />
									</v-btn>
								</div>
							</div>
						</div>

						<div class="flex items-center justify-between">
							<v-btn size="small" variant="outlined" color="primary" rounded="pill" class="text-none" @click="$emit('add-bulk-row')">
								+ Add Row
							</v-btn>
							<div v-if="bulkResult" class="text-xs font-semibold">
								Processed: {{ bulkResult.processed ?? 0 }} |
								<span class="text-emerald-500">Succeeded: {{ bulkResult.succeeded ?? 0 }}</span> |
								<span class="text-red-500">Failed: {{ bulkResult.failed ?? 0 }}</span>
							</div>
						</div>

						<div class="flex gap-3 pt-4 border-t border-border" style="border-color: rgb(var(--color-border))">
							<v-btn variant="text" rounded="pill" class="flex-1 text-none" @click="bulkOpen = false">
								Close
							</v-btn>
							<v-btn color="primary" variant="flat" rounded="pill" class="flex-1 text-none text-white" :loading="submittingBulk" type="submit">
								Submit Bulk Adjustment
							</v-btn>
						</div>
					</form>
				</div>
			</v-card>
		</v-dialog>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
	dashboard: any
	disabledMessage: string | null
	configModalOpen: boolean
	configForm: Record<string, any>
	savingConfig: boolean
	bulkModalOpen: boolean
	bulkRows: any[]
	bulkResult: any
	submittingBulk: boolean
	products: any[]
	branches: any[]
}>()

const emit = defineEmits([
	'update:configModalOpen',
	'update:bulkModalOpen',
	'save-config',
	'submit-bulk',
	'add-bulk-row',
	'remove-bulk-row',
])

const summary = computed(() => props.dashboard?.summary || props.dashboard || null)

const configOpen = computed({
	get: () => props.configModalOpen,
	set: (v) => emit('update:configModalOpen', v),
})

const bulkOpen = computed({
	get: () => props.bulkModalOpen,
	set: (v) => emit('update:bulkModalOpen', v),
})
</script>
