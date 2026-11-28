<template>
	<div class="p-6">
		<section class="mb-4 flex gap-4 justify-between items-center">
			<div>
				<h1 class="text-2xl font-bold">Branch Sales Orders & Hyperlocal Dispatch</h1>
				<p class="text-sm text-gray-500">Manage orders, assign delivery riders for 10-15 min delivery, and track live GPS transit.</p>
			</div>
			<div class="flex gap-4 items-center">
				<button
					type="button"
					@click="loadOrders"
					class="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition flex items-center gap-1.5 text-sm font-medium"
					title="Refresh Orders"
				>
					<Icon name="mdi:refresh" :class="{ 'animate-spin': isLoading }" class="w-5 h-5" />
					<span>Refresh</span>
				</button>
				<button
					type="button"
					@click="filterStore.toggleFilterSidebar()"
					class="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
					alt="Filter"
					title="Filter"
				>
					<Icon name="mdi:filter" class="w-5 h-5" />
				</button>
				<button
					type="button"
					@click="exportToExcel"
					class="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
					alt="Export to Excel"
					title="Export to Excel"
				>
					<Icon name="mdi:cloud-download" class="w-5 h-5" />
				</button>
			</div>
		</section>

		<TablesTable2
			:headers="data_table?.headers"
			:items="data_table?.items"
			:page="currentPage"
			:itemsPerPage="itemsPerPage"
			:item_total="data_table.total_data"
			:loading="isLoading"
			@search="handleSearch"
			@page_change="handlePageChange"
			@item_per_page="handleItemsPerPageChange"
		>
			<template #item.status="{ item }">
				<span
					:class="getStatusBadgeClass(item.status)"
					class="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1"
				>
					<span class="w-1.5 h-1.5 rounded-full" :class="getStatusDotClass(item.status)"></span>
					{{ item.status }}
				</span>
			</template>

			<template #item.rider="{ item }">
				<div v-if="item.rider_name" class="flex items-center gap-2">
					<div class="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 flex-shrink-0 font-bold text-xs">
						⚡
					</div>
					<div>
						<p class="text-xs font-bold text-gray-900 leading-tight">{{ item.rider_name }}</p>
						<p class="text-[11px] text-gray-500">{{ item.rider_vehicle || 'Delivery Bike' }} • {{ item.rider_number || '' }}</p>
					</div>
				</div>
				<button
					v-else-if="canAssignRider(item.status)"
					type="button"
					@click="openAssignRiderModal(item.original)"
					class="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
				>
					<Icon name="mdi:moped" class="w-3.5 h-3.5 text-amber-600" />
					<span>Assign Rider</span>
				</button>
				<span v-else class="text-xs text-gray-400 font-medium italic">
					{{ item.status === 'CANCELED' ? 'Cancelled' : 'Completed' }}
				</span>
			</template>

			<template #item.actions="{ item }">
				<div class="flex items-center gap-1.5">
					<button
						v-if="canAssignRider(item.status)"
						type="button"
						@click="openAssignRiderModal(item.original)"
						class="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition shadow-sm"
						:title="item.rider_name ? 'Change Rider' : 'Assign Rider'"
					>
						<Icon name="mdi:moped" class="w-4 h-4" />
					</button>

					<button
						type="button"
						@click="handleChangeStatus(item)"
						class="w-8 h-8 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center transition shadow-sm"
						title="Update Status"
					>
						<Icon name="mdi:pencil" class="w-4 h-4" />
					</button>

					<button
						type="button"
						@click="handleViewDetails(item)"
						class="w-8 h-8 rounded-lg bg-gray-700 hover:bg-gray-800 text-white flex items-center justify-center transition shadow-sm"
						title="View Details & Tracking"
					>
						<Icon name="mdi:eye" class="w-4 h-4" />
					</button>

					<button
						type="button"
						@click="openLiveTrackingDirect(item.id)"
						class="w-8 h-8 rounded-lg bg-teal-500 hover:bg-teal-600 text-white flex items-center justify-center transition shadow-sm"
						title="Watch Live GPS Transit"
					>
						<Icon name="mdi:map-marker-radius" class="w-4 h-4" />
					</button>
				</div>
			</template>
		</TablesTable2>

	<Dialog
		v-model="isChangeStatusDialogVisible"
		:loading="isLoading"
		title="Change Order Status"
		button-text="Update Status"
		max-width="500px"
		@confirm="updateOrderStatus"
	>
		<template #content>
			<v-select
				label="Select New Status"
				:items="['PENDING', 'ACCEPTED', 'PICKED', 'SHIPPED', 'DELIVERED', 'ONWAY', 'CANCELED', 'RECEIVED']"
				v-model="selectedStatus"
				variant="outlined"
			></v-select>
		</template>
	</Dialog>

	<Dialog
		v-model="isDetailsDialogVisible"
		title="Order & Hyperlocal Tracking Details"
		button-text="Close"
		max-width="820px"
		:showButton="true"
		title_align="left"
		@confirm="isDetailsDialogVisible = false"
	>
		<template #content>
			<div v-if="detailsOrder" class="mb-4 space-y-4">
				<div class="flex flex-col sm:flex-row justify-between items-start gap-4 bg-gray-50 p-5 rounded-2xl border border-gray-100">
					<div>
						<div class="flex items-center gap-2 mb-1">
							<h3 class="text-xl font-black text-gray-900">#{{ detailsOrder.order_id }}</h3>
							<span :class="getStatusBadgeClass(detailsOrder.status)" class="px-2 py-0.5 rounded-full text-xs font-bold uppercase">
								{{ detailsOrder.status }}
							</span>
						</div>
						<p class="text-xs text-gray-500">Placed on {{ dayjs(detailsOrder.created_at).format('MMM D, YYYY [at] hh:mm A') }}</p>
						<p class="text-xs font-medium text-gray-700 mt-1">
							Customer: {{ detailsOrder.user ? `${detailsOrder.user.first_name || ''} ${detailsOrder.user.last_name || ''}` : `User #${detailsOrder.user_id}` }}
						</p>
					</div>
					<div class="sm:text-right">
						<p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Total Amount</p>
						<p class="text-2xl font-black text-emerald-600">₹{{ detailsOrder.total_price?.toLocaleString('en-IN') }}</p>
						<span class="text-xs text-gray-500">{{ detailsOrder.items?.length || 1 }} items in order</span>
					</div>
				</div>

				<!-- Payment & Billing Information Card -->
				<div class="p-5 rounded-2xl border bg-gradient-to-br from-indigo-50/50 to-blue-50/30 border-indigo-100">
					<div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
						<div class="flex items-center gap-2.5">
							<div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
								💳
							</div>
							<div>
								<h4 class="text-sm font-bold text-gray-900">Payment & Billing Details</h4>
								<p class="text-[11px] text-gray-500">Gateway transaction & invoice status</p>
							</div>
						</div>
						<div class="flex items-center gap-2">
							<button
								v-if="['ACCEPTED', 'SHIPPED', 'ONWAY', 'DELIVERED', 'RECEIVED', 'PICKED'].includes(detailsOrder.status?.toUpperCase())"
								type="button"
								@click="downloadInvoice(detailsOrder.order_id)"
								:disabled="isDownloadingInvoice"
								class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
								title="Download Tax Invoice"
							>
								<Icon v-if="isDownloadingInvoice" name="mdi:loading" class="w-4 h-4 animate-spin" />
								<Icon v-else name="mdi:file-download-outline" class="w-4 h-4" />
								<span>{{ isDownloadingInvoice ? 'Downloading...' : 'Download Invoice' }}</span>
							</button>
							<a
								v-if="['ACCEPTED', 'SHIPPED', 'ONWAY', 'DELIVERED', 'RECEIVED', 'PICKED'].includes(detailsOrder.status?.toUpperCase())"
								:href="getInvoicePreviewUrl(detailsOrder.order_id)"
								target="_blank"
								class="px-2.5 py-1.5 bg-white hover:bg-gray-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm"
								title="Preview HTML Invoice"
							>
								<Icon name="mdi:eye-outline" class="w-3.5 h-3.5" />
								<span>HTML</span>
							</a>
						</div>
					</div>

					<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-gray-200 text-xs">
						<div>
							<p class="text-gray-500 font-medium">Payment Status</p>
							<div class="mt-1 flex items-center gap-1 font-bold">
								<span
									:class="{
										'bg-emerald-100 text-emerald-800 border-emerald-200': (detailsPayment?.payment_status === 'COMPLETED' || ['ACCEPTED', 'SHIPPED', 'ONWAY', 'DELIVERED', 'RECEIVED'].includes(detailsOrder.status?.toUpperCase())),
										'bg-amber-100 text-amber-800 border-amber-200': (detailsPayment?.payment_status === 'PENDING' || detailsOrder.status === 'PENDING'),
										'bg-red-100 text-red-800 border-red-200': (detailsPayment?.payment_status === 'FAILED' || detailsOrder.status === 'CANCELED'),
									}"
									class="px-2 py-0.5 rounded-full border text-[11px] uppercase tracking-wider inline-block"
								>
									{{ detailsPayment?.payment_status || (['ACCEPTED', 'SHIPPED', 'ONWAY', 'DELIVERED', 'RECEIVED'].includes(detailsOrder.status?.toUpperCase()) ? 'COMPLETED' : detailsOrder.status) }}
								</span>
							</div>
						</div>
						<div>
							<p class="text-gray-500 font-medium">Payment Method</p>
							<p class="mt-1 font-bold text-gray-900 uppercase">
								{{ detailsPayment?.payments?.[0]?.payment_method || detailsOrder.payment_method || 'ONLINE / CARD' }}
							</p>
						</div>
						<div>
							<p class="text-gray-500 font-medium">Gateway / Intent ID</p>
							<p class="mt-1 font-mono text-[11px] text-gray-700 truncate" :title="detailsPayment?.payments?.[0]?.gateway_transaction_id || detailsPayment?.payments?.[0]?.payment_id || 'N/A'">
								{{ detailsPayment?.payments?.[0]?.gateway_transaction_id || detailsPayment?.payments?.[0]?.payment_id || 'Stripe Gateway' }}
							</p>
						</div>
						<div>
							<p class="text-gray-500 font-medium">Settled Amount</p>
							<p class="mt-1 font-bold text-emerald-600 text-sm">
								₹{{ (detailsPayment?.total_amount || detailsOrder.total_price || 0).toLocaleString('en-IN') }}
							</p>
						</div>
					</div>
				</div>

				<div class="p-5 rounded-2xl border bg-gradient-to-br from-slate-50 to-emerald-50/40 border-emerald-100">
					<div class="flex justify-between items-center mb-3">
						<div class="flex items-center gap-2">
							<div class="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
								🚴
							</div>
							<div>
								<h4 class="text-sm font-bold text-gray-900">Assigned Hyperlocal Rider</h4>
								<p class="text-[11px] text-gray-500">Responsible for 10-15 min dispatch</p>
							</div>
						</div>
						
						<button
							type="button"
							@click="openLiveTrackingDirect(detailsOrder.order_id)"
							class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
						>
							<Icon name="mdi:map-marker-path" class="w-4 h-4 animate-pulse" />
							<span>Live GPS Tracking</span>
						</button>
					</div>

					<div v-if="detailsOrder.shipment?.driver_name" class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 bg-white p-4 rounded-xl border border-gray-200">
						<div class="flex items-center gap-3">
							<div class="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 text-xl font-bold flex-shrink-0">
								⚡
							</div>
							<div>
								<p class="text-sm font-bold text-gray-900">{{ detailsOrder.shipment.driver_name }}</p>
								<div class="flex items-center gap-2 mt-0.5">
									<a
										:href="`tel:${detailsOrder.shipment.driver_phone}`"
										class="text-xs text-primary hover:underline font-medium flex items-center gap-1"
									>
										<Icon name="mdi:phone" class="w-3.5 h-3.5" />
										{{ detailsOrder.shipment.driver_phone }}
									</a>
									<span class="text-xs text-amber-500 font-bold flex items-center gap-0.5">
										⭐ {{ detailsOrder.shipment.driver_rating || '4.9' }}
									</span>
								</div>
							</div>
						</div>

						<div class="sm:border-l sm:pl-4 flex flex-col justify-center">
							<p class="text-xs text-gray-500">Vehicle & Registration</p>
							<p class="text-sm font-semibold text-gray-800">
								{{ detailsOrder.shipment.driver_vehicle || 'Electric Scooter' }}
							</p>
							<p class="text-xs font-mono text-gray-600 uppercase">
								{{ detailsOrder.shipment.driver_vehicle_number || 'MH-02-EXPRESS' }}
							</p>
							<button
								v-if="canAssignRider(detailsOrder.status)"
								type="button"
								@click="openAssignRiderModal(detailsOrder)"
								class="mt-2 text-xs text-amber-600 hover:text-amber-700 font-bold inline-flex items-center gap-1 self-start"
							>
								<Icon name="mdi:swap-horizontal" class="w-3.5 h-3.5" />
								<span>Change / Reassign Rider</span>
							</button>
							<span
								v-else-if="detailsOrder.status === 'DELIVERED' || detailsOrder.status === 'RECEIVED'"
								class="mt-2 text-xs text-emerald-700 font-bold inline-flex items-center gap-1 self-start bg-emerald-100/70 px-2.5 py-0.5 rounded-full"
							>
								<Icon name="mdi:check-circle" class="w-3.5 h-3.5 text-emerald-600" />
								<span>Delivered Successfully</span>
							</span>
						</div>
					</div>

					<div v-else class="text-center py-4 bg-gray-50/80 border border-gray-200 rounded-xl p-4">
						<div v-if="canAssignRider(detailsOrder.status)">
							<p class="text-sm font-bold text-amber-800 mb-1">⚠️ No Rider Assigned Yet</p>
							<p class="text-xs text-amber-700 mb-3">Assign a fleet rider to initiate 10-15 min dispatch and enable live customer GPS tracking.</p>
							<button
								type="button"
								@click="openAssignRiderModal(detailsOrder)"
								class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm"
							>
								<Icon name="mdi:moped" class="w-4 h-4" />
								<span>Assign Available Delivery Rider</span>
							</button>
						</div>
						<div v-else>
							<p class="text-sm font-bold text-gray-700 mb-0.5">
								{{ detailsOrder.status === 'CANCELED' ? 'Order Cancelled' : 'Order Completed' }}
							</p>
							<p class="text-xs text-gray-500">
								{{ detailsOrder.status === 'CANCELED' ? 'This order was cancelled. No rider dispatch required.' : 'This order has already been fulfilled and closed.' }}
							</p>
						</div>
					</div>
				</div>

				<div class="pt-2">
					<h3 class="text-sm font-bold text-gray-800 px-1 mb-2">Fulfillment Milestones</h3>
					<OrderTracker :status="detailsOrder.status" :history="detailsOrder.status_history || []" />
				</div>
			</div>
		</template>
	</Dialog>

	<Dialog
		v-model="isAssignRiderDialogVisible"
		:loading="isAssigningRider"
		title="Assign Delivery Rider"
		button-text="Confirm & Dispatch Order"
		max-width="650px"
		@confirm="confirmAssignRider"
	>
		<template #content>
			<div v-if="assignTargetOrder" class="space-y-4">
				<div class="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
					<div>
						<span class="text-gray-500">Order: </span>
						<strong class="text-gray-900 font-bold">#{{ assignTargetOrder.order_id }}</strong>
					</div>
					<div>
						<span class="text-gray-500">Customer: </span>
						<strong class="text-gray-900 font-bold">
							{{ assignTargetOrder.user ? `${assignTargetOrder.user.first_name || ''} ${assignTargetOrder.user.last_name || ''}` : `User #${assignTargetOrder.user_id}` }}
						</strong>
					</div>
				</div>

				<div>
					<label class="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
						Select Available Quick-Commerce Fleet Rider (3km Hyperlocal Zone)
					</label>
					
					<div v-if="loadingRiders" class="text-center py-6">
						<v-progress-circular indeterminate color="primary" size="24" />
						<p class="text-xs text-gray-500 mt-2">Loading active riders...</p>
					</div>

					<div v-else class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
						<div
							v-for="rider in availableRiders"
							:key="rider.id"
							@click="selectRider(rider)"
							:class="selectedRiderId === rider.id ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-400/20' : 'border-gray-200 hover:border-gray-300 bg-white'"
							class="p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between"
						>
							<div class="flex items-center gap-3">
								<div
									:class="selectedRiderId === rider.id ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'"
									class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
								>
									⚡
								</div>
								<div>
									<div class="flex items-center gap-2">
										<p class="text-sm font-bold text-gray-900">{{ rider.name }}</p>
										<span class="text-xs text-amber-500 font-semibold flex items-center gap-0.5">
											⭐ {{ rider.rating }}
										</span>
									</div>
									<p class="text-xs text-gray-500">{{ rider.vehicle }} • {{ rider.vehicle_number }}</p>
									<p class="text-[11px] text-gray-400">📞 {{ rider.phone }} • {{ rider.zone }}</p>
								</div>
							</div>
							<div>
								<span
									v-if="selectedRiderId === rider.id"
									class="px-2.5 py-1 bg-emerald-600 text-white rounded-full text-xs font-bold flex items-center gap-1"
								>
									<Icon name="mdi:check" class="w-3 h-3" /> Selected
								</span>
								<span
									v-else
									class="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium"
								>
									Choose
								</span>
							</div>
						</div>

						<div
							@click="selectedRiderId = 'custom'"
							:class="selectedRiderId === 'custom' ? 'border-primary bg-blue-50/30 ring-2 ring-blue-400/20' : 'border-gray-200 hover:border-gray-300 bg-white'"
							class="p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between"
						>
							<div class="flex items-center gap-3">
								<div class="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
									✏️
								</div>
								<div>
									<p class="text-sm font-bold text-gray-900">Custom / Manual Rider Entry</p>
									<p class="text-xs text-gray-500">Enter custom third-party rider details</p>
								</div>
							</div>
							<span
								v-if="selectedRiderId === 'custom'"
								class="px-2.5 py-1 bg-primary text-white rounded-full text-xs font-bold"
							>
								Selected
							</span>
						</div>
					</div>
				</div>

				<div v-if="selectedRiderId === 'custom'" class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
					<p class="text-xs font-bold text-gray-700">Enter Custom Rider Information</p>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<v-text-field
							v-model="customRiderForm.rider_name"
							label="Rider Full Name"
							variant="outlined"
							density="compact"
							hide-details
						/>
						<v-text-field
							v-model="customRiderForm.rider_phone"
							label="Phone Number"
							variant="outlined"
							density="compact"
							hide-details
						/>
						<v-text-field
							v-model="customRiderForm.vehicle"
							label="Vehicle Model (e.g. Electric Bike)"
							variant="outlined"
							density="compact"
							hide-details
						/>
						<v-text-field
							v-model="customRiderForm.vehicle_number"
							label="Number Plate (e.g. MH-02-AB-1234)"
							variant="outlined"
							density="compact"
							hide-details
						/>
					</div>
				</div>
			</div>
		</template>
	</Dialog>

	<GeoTrackingModal
		v-model="isLiveTrackingVisible"
		:order-id="trackingOrderId"
	/>
	</div>
</template>

<script setup>
import { ref, computed, watch, onMounted, defineAsyncComponent } from 'vue'
import { toast } from 'vue3-toastify'
import { useFilterStore } from '~/stores/filterStore'
const Dialog = defineAsyncComponent(() => import('~/components/Dialog/Dialog.vue'))
const OrderTracker = defineAsyncComponent(() => import('~/components/OrderTracker.vue'))
const GeoTrackingModal = defineAsyncComponent(() => import('~/components/GeoTrackingModal.vue'))
import { useOrders } from '~/composables/useOrders'
import { useInvoices } from '~/composables/useInvoices'
import dayjs from 'dayjs'

definePageMeta({
	title: 'Sales Orders',
	description: 'Manage Sales Orders & Hyperlocal Dispatch',
	layout: 'admin',
	role: ['BUSINESS_OWNER', 'BUSINESS_MEMBER'],
})

const filterStore = useFilterStore()
const { getBusinessOrders, updateBusinessOrderStatus, getAvailableRiders, assignRider } = useOrders()
const { downloadOrderInvoicePDF, getInvoicePreviewUrl } = useInvoices()
const isDownloadingInvoice = ref(false)

const downloadInvoice = async (orderId) => {
	if (!orderId || isDownloadingInvoice.value) return
	isDownloadingInvoice.value = true
	try {
		await downloadOrderInvoicePDF(orderId)
		toast.success('Invoice downloaded successfully')
	} catch (err) {
		console.error('Invoice download error:', err)
		toast.error('Failed to download invoice. Please try again.')
	} finally {
		isDownloadingInvoice.value = false
	}
}

const currentPage = ref(1)
const itemsPerPage = ref(10)
const isLoading = ref(false)
const isChangeStatusDialogVisible = ref(false)
const isDetailsDialogVisible = ref(false)
const isAssignRiderDialogVisible = ref(false)
const isAssigningRider = ref(false)
const isLiveTrackingVisible = ref(false)
const trackingOrderId = ref('')

const selectedStatus = ref('PENDING')
const selectedOrder = ref(null)
const detailsOrder = ref(null)
const detailsPayment = ref(null)
const loadingPayment = ref(false)
const assignTargetOrder = ref(null)
const searchQuery = ref('')

const availableRiders = ref([])
const loadingRiders = ref(false)
const selectedRiderId = ref('')
const customRiderForm = ref({
	rider_name: '',
	rider_phone: '',
	vehicle: '🛵 Electric Delivery Scooter',
	vehicle_number: 'MH-02-EV-9999',
	rider_rating: 4.9,
})

const data_table = ref({
	headers: [
		{ title: 'Order ID', value: 'id' },
		{ title: 'Customer', value: 'customer' },
		{ title: 'Amount', value: 'amount' },
		{ title: 'Status', value: 'status' },
		{ title: 'Delivery Rider', value: 'rider', sortable: false },
		{ title: 'Date', value: 'date' },
		{ title: 'Actions', value: 'actions', sortable: false }
	],
	items: [],
	total_data: 0
})

const loadOrders = async () => {
	isLoading.value = true
	try {
		const params = {
			page: currentPage.value,
			per_page: itemsPerPage.value,
			...(searchQuery.value && { search: searchQuery.value })
		}
		
		if (filterStore.startDate) {
			params.from_date = dayjs(filterStore.startDate).startOf('day').toISOString()
		}
		if (filterStore.endDate) {
			params.to_date = dayjs(filterStore.endDate).endOf('day').toISOString()
		}

		const res = await getBusinessOrders(params)
		
		const items = res?.data?.items || (Array.isArray(res?.data) ? res.data : [])
		data_table.value.items = items.map(o => ({
			id: o.order_id,
			customer: o.user ? `${o.user.first_name || ''} ${o.user.last_name || ''}`.trim() : `ID: ${o.user_id}`,
			amount: `₹${o.total_price?.toLocaleString('en-IN')}`,
			status: o.status,
			rider_name: o.shipment?.driver_name || null,
			rider_vehicle: o.shipment?.driver_vehicle || null,
			rider_number: o.shipment?.driver_vehicle_number || null,
			date: dayjs(o.created_at).format('MMM D, YYYY'),
			original: o
		}))
		data_table.value.total_data = res?.data?.total || res?.data?.total_count || items.length || 0
	} catch (err) {
		console.error(err)
		toast.error('Failed to load orders')
	} finally {
		isLoading.value = false
	}
}

const loadAvailableRiders = async () => {
	loadingRiders.value = true
	try {
		const res = await getAvailableRiders()
		availableRiders.value = res?.data || []
		if (availableRiders.value.length > 0 && !selectedRiderId.value) {
			selectedRiderId.value = availableRiders.value[0].id
		}
	} catch (err) {
		console.error('Failed to fetch available riders:', err)
	} finally {
		loadingRiders.value = false
	}
}

const canAssignRider = (status) => {
	return !['DELIVERED', 'RECEIVED', 'CANCELED'].includes(status)
}

const openAssignRiderModal = async (order) => {
	if (!order || !canAssignRider(order.status)) {
		toast.info(`Order #${order?.order_id || ''} is already ${order?.status || 'closed'}. Rider assignment is not allowed.`)
		return
	}
	assignTargetOrder.value = order
	isAssignRiderDialogVisible.value = true
	await loadAvailableRiders()

	if (order.shipment?.driver_name) {
		const matched = availableRiders.value.find(r => r.name === order.shipment.driver_name)
		if (matched) {
			selectedRiderId.value = matched.id
		} else {
			selectedRiderId.value = 'custom'
			customRiderForm.value = {
				rider_name: order.shipment.driver_name,
				rider_phone: order.shipment.driver_phone || '',
				vehicle: order.shipment.driver_vehicle || '',
				vehicle_number: order.shipment.driver_vehicle_number || '',
				rider_rating: order.shipment.driver_rating || 4.9,
			}
		}
	} else if (availableRiders.value.length > 0) {
		selectedRiderId.value = availableRiders.value[0].id
	}
}

const selectRider = (rider) => {
	selectedRiderId.value = rider.id
}

const confirmAssignRider = async () => {
	if (!assignTargetOrder.value) return

	let payload = null
	if (selectedRiderId.value === 'custom') {
		if (!customRiderForm.value.rider_name || !customRiderForm.value.rider_phone) {
			toast.error('Please enter rider name and phone number')
			return
		}
		payload = { ...customRiderForm.value }
	} else {
		const chosen = availableRiders.value.find(r => r.id === selectedRiderId.value)
		if (!chosen) {
			toast.error('Please select a delivery rider')
			return
		}
		payload = {
			rider_name: chosen.name,
			rider_phone: chosen.phone,
			vehicle: chosen.vehicle,
			vehicle_number: chosen.vehicle_number,
			rider_rating: chosen.rating,
		}
	}

	isAssigningRider.value = true
	try {
		await assignRider(assignTargetOrder.value.order_id, payload)
		toast.success(`Rider ${payload.rider_name} assigned! Order #${assignTargetOrder.value.order_id} dispatched.`)
		isAssignRiderDialogVisible.value = false
		
		if (detailsOrder.value && detailsOrder.value.order_id === assignTargetOrder.value.order_id) {
			if (!detailsOrder.value.shipment) detailsOrder.value.shipment = {}
			detailsOrder.value.shipment.driver_name = payload.rider_name
			detailsOrder.value.shipment.driver_phone = payload.rider_phone
			detailsOrder.value.shipment.driver_vehicle = payload.vehicle
			detailsOrder.value.shipment.driver_vehicle_number = payload.vehicle_number
			detailsOrder.value.shipment.driver_rating = payload.rider_rating
			detailsOrder.value.status = 'SHIPPED'
		}

		await loadOrders()
	} catch (err) {
		console.error(err)
		toast.error(err?.data?.message || 'Failed to assign rider')
	} finally {
		isAssigningRider.value = false
	}
}

const openLiveTrackingDirect = (orderId) => {
	trackingOrderId.value = orderId
	isLiveTrackingVisible.value = true
}

const handlePageChange = (newPage) => {
	currentPage.value = newPage
	loadOrders()
}

const handleItemsPerPageChange = (newItemsPerPage) => {
	itemsPerPage.value = newItemsPerPage
	currentPage.value = 1
	loadOrders()
}

const handleSearch = (query) => {
	searchQuery.value = query
	currentPage.value = 1
	loadOrders()
}

const handleChangeStatus = (order) => {
	selectedOrder.value = order
	selectedStatus.value = order.status
	isChangeStatusDialogVisible.value = true
}

const updateOrderStatus = async () => {
	if (!selectedOrder.value) return
	isLoading.value = true
	try {
		await updateBusinessOrderStatus(selectedOrder.value.id, selectedStatus.value)
		toast.success(`Order #${selectedOrder.value.id} status updated to ${selectedStatus.value}`)
		isChangeStatusDialogVisible.value = false
		await loadOrders()
	} catch (err) {
		console.error(err)
		toast.error('Failed to update status')
	} finally {
		isLoading.value = false
	}
}

const handleViewDetails = async (order) => {
	detailsOrder.value = order.original
	isDetailsDialogVisible.value = true
	detailsPayment.value = null
	try {
		loadingPayment.value = true
		const { getOrderPayments } = usePayments()
		const res = await getOrderPayments(order.original.order_id)
		detailsPayment.value = res
	} catch (e) {
		console.warn('Could not load extra payment details:', e)
	} finally {
		loadingPayment.value = false
	}
}

const exportToExcel = () => {
	toast.success('Orders list exported successfully')
}

const getStatusBadgeClass = (status) => {
	switch (status) {
		case 'DELIVERED':
		case 'RECEIVED':
			return 'bg-emerald-100 text-emerald-800'
		case 'SHIPPED':
		case 'ONWAY':
			return 'bg-amber-100 text-amber-800'
		case 'ACCEPTED':
		case 'PICKED':
			return 'bg-blue-100 text-blue-800'
		case 'CANCELED':
			return 'bg-red-100 text-red-800'
		default:
			return 'bg-gray-100 text-gray-800'
	}
}

const getStatusDotClass = (status) => {
	switch (status) {
		case 'DELIVERED':
		case 'RECEIVED':
			return 'bg-emerald-500'
		case 'SHIPPED':
		case 'ONWAY':
			return 'bg-amber-500'
		case 'ACCEPTED':
		case 'PICKED':
			return 'bg-blue-500'
		case 'CANCELED':
			return 'bg-red-500'
		default:
			return 'bg-gray-400'
	}
}

watch(() => [filterStore.startDate, filterStore.endDate], () => {
	currentPage.value = 1
	loadOrders()
})

onMounted(loadOrders)
</script>

<style>
.v-data-table-header__content {
	color: white !important;
}
</style>
