<template>
	<div class="p-6" style="color: rgb(var(--color-text))">
		<!-- Header & Quick Actions -->
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
			<div>
				<h1 class="text-2xl font-bold flex items-center gap-2">
					<span>🛵</span>
					<span>Delivery Fleet & Rider Partners</span>
				</h1>
				<p class="text-sm text-gray-500 mt-0.5">
					Manage dark store fleet riders, approve partner applications, and monitor 10–15 min rapid dispatch availability.
				</p>
			</div>
			<div class="flex items-center gap-3">
				<NuxtLink
					to="/delivery-partner/join"
					class="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
				>
					<Icon name="mdi:account-plus-outline" class="w-4 h-4 text-emerald-600" />
					<span>Public Join Link</span>
				</NuxtLink>
				<button
					type="button"
					@click="loadRiders"
					class="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
					title="Refresh Fleet"
				>
					<Icon name="mdi:refresh" :class="{ 'animate-spin': loading }" class="w-4 h-4" />
				</button>
				<button
					type="button"
					@click="openAddRiderModal"
					class="px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
				>
					<Icon name="mdi:plus-circle" class="w-4 h-4" />
					<span>Add Delivery Partner</span>
				</button>
			</div>
		</div>

		<!-- Telemetry / Summary Widgets -->
		<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
			<div class="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3.5">
				<div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-black">
					🛵
				</div>
				<div>
					<p class="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Fleet</p>
					<p class="text-xl font-bold text-gray-900">{{ riders.length }}</p>
				</div>
			</div>

			<div class="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3.5">
				<div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-black">
					⚡
				</div>
				<div>
					<p class="text-xs text-gray-400 font-semibold uppercase tracking-wider">Ready for Dispatch</p>
					<p class="text-xl font-bold text-emerald-600">{{ availableRidersCount }}</p>
				</div>
			</div>

			<div class="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3.5">
				<div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-black">
					📋
				</div>
				<div>
					<p class="text-xs text-gray-400 font-semibold uppercase tracking-wider">Pending KYC</p>
					<p class="text-xl font-bold text-amber-600">{{ pendingKycCount }}</p>
				</div>
			</div>

			<div class="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-3.5">
				<div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-black">
					⭐
				</div>
				<div>
					<p class="text-xs text-gray-400 font-semibold uppercase tracking-wider">Avg Fleet Rating</p>
					<p class="text-xl font-bold text-purple-600">{{ avgRating }}</p>
				</div>
			</div>
		</div>

		<!-- Filters & Search Toolbar -->
		<div class="p-4 bg-white rounded-2xl border border-gray-200/80 shadow-sm mb-6 flex flex-wrap items-center justify-between gap-3">
			<div class="flex-1 min-w-[240px] max-w-md relative">
				<input
					v-model="searchQuery"
					type="text"
					placeholder="Search rider by name, phone, plate, ID..."
					class="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
				/>
				<Icon name="mdi:magnify" class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
			</div>

			<div class="flex flex-wrap items-center gap-2 text-xs">
				<!-- Availability Filter -->
				<select
					v-model="filterAvailability"
					class="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20"
				>
					<option value="ALL">All Availabilities</option>
					<option value="AVAILABLE">Available (Idle)</option>
					<option value="BUSY">Delivering / Busy</option>
				</select>

				<!-- KYC Status Filter -->
				<select
					v-model="filterKyc"
					class="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20"
				>
					<option value="ALL">All KYC Status</option>
					<option value="VERIFIED">Verified / Approved</option>
					<option value="PENDING">Pending Review</option>
				</select>

				<!-- Branch Filter -->
				<select
					v-model="filterBranchId"
					class="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20"
				>
					<option :value="null">All Branches & Hubs</option>
					<option v-for="b in branchesList" :key="b.id" :value="b.id">
						{{ b.branch_name }}
					</option>
				</select>
			</div>
		</div>

		<!-- Riders Cards Grid -->
		<div v-if="loading" class="text-center py-16">
			<v-progress-circular indeterminate color="primary" size="32" />
			<p class="text-xs text-gray-500 mt-2">Loading fleet partners...</p>
		</div>

		<div v-else-if="filteredRiders.length === 0" class="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
			<div class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mx-auto mb-3">
				🛵
			</div>
			<h3 class="text-base font-bold text-gray-800">No delivery partners found</h3>
			<p class="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-4">
				{{ searchQuery ? 'Try adjusting your search criteria or filters.' : 'Add your first delivery rider to begin 10–15 min rapid order dispatches.' }}
			</p>
			<button
				type="button"
				@click="openAddRiderModal"
				class="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition shadow-sm"
			>
				+ Register Delivery Partner
			</button>
		</div>

		<div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
			<div
				v-for="rider in filteredRiders"
				:key="rider.rider_id || rider.id"
				class="p-5 rounded-2xl bg-white border border-gray-200/80 hover:border-gray-300 hover:shadow-md transition flex flex-col justify-between"
			>
				<div>
					<!-- Card Header -->
					<div class="flex items-start justify-between gap-3 mb-3">
						<div class="flex items-center gap-3">
							<div class="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
								{{ getRiderInitials(rider.name) }}
							</div>
							<div>
								<div class="flex items-center gap-2">
									<h3 class="text-sm font-bold text-gray-900">{{ rider.name }}</h3>
									<span
										:class="rider.kyc_status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
										class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
									>
										{{ rider.kyc_status }}
									</span>
								</div>
								<p class="text-xs text-gray-500 font-mono">{{ rider.rider_id }}</p>
							</div>
						</div>

						<div class="flex items-center gap-1">
							<button
								type="button"
								@click="openEditRiderModal(rider)"
								class="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-800 transition"
								title="Edit Details"
							>
								<Icon name="mdi:pencil-outline" class="w-4 h-4" />
							</button>
							<button
								type="button"
								@click="confirmDeleteRider(rider)"
								class="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition"
								title="Deactivate Rider"
							>
								<Icon name="mdi:trash-can-outline" class="w-4 h-4" />
							</button>
						</div>
					</div>

					<!-- Vehicle & License Badge -->
					<div class="p-3 bg-gray-50/90 rounded-xl border border-gray-100 mb-3 space-y-1 text-xs">
						<div class="flex items-center justify-between">
							<span class="text-gray-600 font-medium flex items-center gap-1">
								<Icon name="mdi:moped" class="w-3.5 h-3.5 text-gray-500" />
								<span>{{ rider.vehicle_type }}</span>
							</span>
							<span class="font-mono font-bold text-gray-800 uppercase px-2 py-0.5 bg-white border border-gray-200 rounded">
								{{ rider.vehicle_number }}
							</span>
						</div>
						<div class="flex items-center justify-between text-[11px] text-gray-500 pt-1">
							<span>DL: {{ rider.driving_license || 'On File' }}</span>
							<span>Aadhaar: {{ rider.aadhar_number ? `•••• ${rider.aadhar_number.slice(-4)}` : 'Verified' }}</span>
						</div>
					</div>

					<!-- Contact & Hub info -->
					<div class="space-y-1.5 text-xs text-gray-600 mb-4">
						<div class="flex items-center gap-1.5">
							<Icon name="mdi:phone-outline" class="w-3.5 h-3.5 text-emerald-600" />
							<a :href="`tel:${rider.phone}`" class="hover:underline font-medium text-gray-800">
								{{ rider.phone }}
							</a>
						</div>
						<div class="flex items-center gap-1.5">
							<Icon name="mdi:map-marker-radius-outline" class="w-3.5 h-3.5 text-blue-500" />
							<span class="truncate">{{ rider.current_zone || rider.branch_name || 'Bandra West 3km Hub' }}</span>
						</div>
					</div>
				</div>

				<!-- Footer Stats & Actions -->
				<div class="pt-3 border-t border-gray-100 flex items-center justify-between">
					<div class="flex items-center gap-3 text-xs">
						<span class="text-amber-600 font-bold flex items-center gap-0.5">
							⭐ {{ rider.rating }}
						</span>
						<span class="text-gray-400">•</span>
						<span class="text-gray-500 font-medium">
							{{ rider.total_deliveries }} drops
						</span>
					</div>

					<!-- Status Toggles / KYC Approval Action -->
					<div class="flex items-center gap-2">
						<button
							v-if="rider.kyc_status === 'PENDING'"
							type="button"
							@click="approveKyc(rider)"
							class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1"
						>
							<Icon name="mdi:check-decagram" class="w-3.5 h-3.5" />
							<span>Approve KYC</span>
						</button>

						<button
							v-else
							type="button"
							@click="toggleAvailability(rider)"
							:class="rider.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'"
							class="px-2.5 py-1 border rounded-lg text-xs font-bold transition flex items-center gap-1"
						>
							<span class="w-2 h-2 rounded-full" :class="rider.is_available ? 'bg-emerald-500' : 'bg-gray-400'"></span>
							<span>{{ rider.is_available ? 'Available' : 'Busy' }}</span>
						</button>
					</div>
				</div>
			</div>
		</div>

		<!-- Add / Edit Rider Dialog -->
		<Dialog
			v-model="isRiderModalOpen"
			:title="isEditing ? 'Update Delivery Partner' : 'Register New Delivery Partner'"
			button-text="Save Partner"
			max-width="620px"
			@confirm="saveRider"
		>
			<template #content>
				<div class="space-y-4 pt-2">
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Full Name *</label>
							<v-text-field
								v-model="riderForm.name"
								placeholder="e.g. Ramesh Patel"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Mobile Number *</label>
							<v-text-field
								v-model="riderForm.phone"
								placeholder="e.g. +91 98201 23456"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
							<v-text-field
								v-model="riderForm.email"
								placeholder="rider@example.com"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Assigned Dark Store Hub / Branch</label>
							<select
								v-model="riderForm.branch_id"
								class="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
							>
								<option :value="null">Central / All Dark Stores</option>
								<option v-for="b in branchesList" :key="b.id" :value="b.id">
									{{ b.branch_name }}
								</option>
							</select>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Vehicle Model *</label>
							<v-text-field
								v-model="riderForm.vehicle_type"
								placeholder="e.g. ⚡ Ather 450X EV Scooter"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Vehicle Number Plate *</label>
							<v-text-field
								v-model="riderForm.vehicle_number"
								placeholder="e.g. MH-02-AB-1234"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Driving License (DL) Number</label>
							<v-text-field
								v-model="riderForm.driving_license"
								placeholder="e.g. DL-042021009988"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Aadhaar Card Number</label>
							<v-text-field
								v-model="riderForm.aadhar_number"
								placeholder="e.g. 1234-5678-9012"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Primary Delivery Zone</label>
							<v-text-field
								v-model="riderForm.current_zone"
								placeholder="e.g. Bandra West 3km Hub"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
						<div>
							<label class="block text-xs font-bold text-gray-700 mb-1">Emergency Contact Phone</label>
							<v-text-field
								v-model="riderForm.emergency_contact"
								placeholder="e.g. +91 98000 00000"
								variant="outlined"
								density="compact"
								hide-details
							/>
						</div>
					</div>

					<div>
						<label class="block text-xs font-bold text-gray-700 mb-1">Notes / KYC Remarks</label>
						<v-textarea
							v-model="riderForm.notes"
							placeholder="Background check notes, shift preferences, or onboarding remarks..."
							variant="outlined"
							density="compact"
							rows="2"
							hide-details
						/>
					</div>
				</div>
			</template>
		</Dialog>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
import { toast } from 'vue3-toastify'
const Dialog = defineAsyncComponent(() => import('~/components/Dialog/Dialog.vue'))
import { useRiders } from '~/composables/useRiders'
import { useBranches } from '~/composables/useBranches'

definePageMeta({
	title: 'Delivery Fleet & Riders',
	description: 'Manage Quick Commerce Delivery Fleet Partners',
	layout: 'admin',
	role: ['BUSINESS_OWNER', 'BUSINESS_MEMBER'],
})

const { getBusinessRiders, createBusinessRider, updateBusinessRider, deleteBusinessRider } = useRiders()
const { getBranches } = useBranches()

const riders = ref([])
const branchesList = ref([])
const loading = ref(false)

const searchQuery = ref('')
const filterAvailability = ref('ALL')
const filterKyc = ref('ALL')
const filterBranchId = ref(null)

const isRiderModalOpen = ref(false)
const isEditing = ref(false)
const editingRiderId = ref(null)

const riderForm = ref({
	name: '',
	phone: '',
	email: '',
	branch_id: null,
	vehicle_type: '⚡ Electric Scooter (Green Fleet)',
	vehicle_number: '',
	driving_license: '',
	aadhar_number: '',
	current_zone: 'Bandra West 3km Hub',
	emergency_contact: '',
	notes: '',
})

// Metrics
const availableRidersCount = computed(() => riders.value.filter(r => r.is_available && r.is_active).length)
const pendingKycCount = computed(() => riders.value.filter(r => r.kyc_status === 'PENDING').length)
const avgRating = computed(() => {
	if (!riders.value.length) return '5.0'
	const total = riders.value.reduce((acc, r) => acc + (parseFloat(r.rating) || 4.9), 0)
	return (total / riders.value.length).toFixed(2)
})

// Filtered List
const filteredRiders = computed(() => {
	return riders.value.filter((r) => {
		if (filterAvailability.value === 'AVAILABLE' && (!r.is_available || !r.is_active)) return false
		if (filterAvailability.value === 'BUSY' && r.is_available) return false
		if (filterKyc.value !== 'ALL' && r.kyc_status !== filterKyc.value) return false
		if (filterBranchId.value !== null && r.branch_id !== filterBranchId.value) return false

		if (searchQuery.value) {
			const q = searchQuery.value.toLowerCase()
			const matchName = r.name?.toLowerCase().includes(q)
			const matchPhone = r.phone?.toLowerCase().includes(q)
			const matchPlate = r.vehicle_number?.toLowerCase().includes(q)
			const matchId = r.rider_id?.toLowerCase().includes(q)
			return matchName || matchPhone || matchPlate || matchId
		}
		return true
	})
})

const loadRiders = async () => {
	loading.value = true
	try {
		const res = await getBusinessRiders()
		riders.value = res?.data || []
	} catch (err) {
		console.error('Failed to load riders fleet:', err)
		toast.error('Failed to load delivery fleet')
	} finally {
		loading.value = false
	}
}

const getRiderInitials = (name) => {
	if (!name) return 'DP'
	const parts = name.trim().split(/\s+/)
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

const loadBranches = async () => {
	try {
		const res = await getBranches()
		const data = res?.data
		branchesList.value = Array.isArray(data) ? data : (data?.items || [])
	} catch (err) {
		console.warn('Could not load branches list:', err)
	}
}

const openAddRiderModal = () => {
	isEditing.value = false
	editingRiderId.value = null
	riderForm.value = {
		name: '',
		phone: '',
		email: '',
		branch_id: branchesList.value.length ? branchesList.value[0].id : null,
		vehicle_type: '⚡ Electric Scooter (Green Fleet)',
		vehicle_number: '',
		driving_license: '',
		aadhar_number: '',
		current_zone: 'Bandra West 3km Hub',
		emergency_contact: '',
		notes: '',
	}
	isRiderModalOpen.value = true
}

const openEditRiderModal = (rider) => {
	isEditing.value = true
	editingRiderId.value = rider.rider_id || rider.id
	riderForm.value = {
		name: rider.name || '',
		phone: rider.phone || '',
		email: rider.email || '',
		branch_id: rider.branch_id || null,
		vehicle_type: rider.vehicle_type || '⚡ Electric Scooter (Green Fleet)',
		vehicle_number: rider.vehicle_number || '',
		driving_license: rider.driving_license || '',
		aadhar_number: rider.aadhar_number || '',
		current_zone: rider.current_zone || '',
		emergency_contact: rider.emergency_contact || '',
		notes: rider.notes || '',
	}
	isRiderModalOpen.value = true
}

const saveRider = async () => {
	if (!riderForm.value.name || !riderForm.value.phone || !riderForm.value.vehicle_number) {
		toast.error('Please fill in required fields: Name, Phone, and Number Plate')
		return
	}

	try {
		if (isEditing.value) {
			await updateBusinessRider(editingRiderId.value, riderForm.value)
			toast.success(`Rider ${riderForm.value.name} updated successfully!`)
		} else {
			await createBusinessRider(riderForm.value)
			toast.success(`Rider ${riderForm.value.name} registered to fleet!`)
		}
		isRiderModalOpen.value = false
		await loadRiders()
	} catch (err) {
		console.error('Error saving delivery partner:', err)
		const msg = err?.response?._data?.detail || 'Failed to save delivery partner'
		toast.error(msg)
	}
}

const approveKyc = async (rider) => {
	try {
		await updateBusinessRider(rider.rider_id || rider.id, {
			kyc_status: 'VERIFIED',
			is_available: true,
		})
		toast.success(`KYC Approved for ${rider.name}! Rider is now active for dispatch.`)
		await loadRiders()
	} catch (err) {
		toast.error('Failed to approve KYC')
	}
}

const toggleAvailability = async (rider) => {
	const nextState = !rider.is_available
	try {
		await updateBusinessRider(rider.rider_id || rider.id, {
			is_available: nextState,
		})
		toast.success(`${rider.name} is now ${nextState ? 'Available for Dispatch' : 'Marked Busy'}`)
		await loadRiders()
	} catch (err) {
		toast.error('Failed to update availability')
	}
}

const confirmDeleteRider = async (rider) => {
	if (!confirm(`Are you sure you want to deactivate ${rider.name} from the active fleet?`)) return
	try {
		await deleteBusinessRider(rider.rider_id || rider.id)
		toast.success(`Rider ${rider.name} deactivated.`)
		await loadRiders()
	} catch (err) {
		toast.error('Failed to deactivate rider')
	}
}

onMounted(() => {
	loadRiders()
	loadBranches()
})
</script>
