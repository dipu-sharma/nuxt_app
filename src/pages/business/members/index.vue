<template>
	<div class="p-6">
		<!-- Page Header -->
		<div class="page-header">
			<div class="header-content">
				<p class="page-subtitle">Manage your team and track member information</p>
			</div>
			<div class="header-actions">
				<button @click="filterStore.toggleFilterSidebar()" class="btn btn-secondary">
					<Icon name="mdi:filter-variant" />
					<span>Filters</span>
				</button>
				<SharedExportButton :data="items" :headers="tableHeaders" filename="all_members" format="excel" />
				<button @click="openAddDialog" class="btn btn-primary">
					<Icon name="mdi:plus" />
					<!-- <span>Add Employee</span> -->
				</button>
			</div>
		</div>

		<!-- Stats Cards -->
		<div class="stats-grid">
			<SharedStatsCard
				title="Total Members"
				:value="stats.total || 0"
				icon="mdi:account-group"
				icon-color="#3B82F6"
				:trend="12"
				subtitle="Active workforce"
			/>
			<SharedStatsCard
				title="Active Members"
				:value="stats.active || 0"
				icon="mdi:account-check"
				icon-color="#10B981"
				:trend="5"
				subtitle="Currently working"
			/>
			<SharedStatsCard
				title="Inactive Members"
				:value="stats.inactive || 0"
				icon="mdi:account-off"
				icon-color="#EF4444"
				:trend="-2"
				subtitle="On leave or terminated"
			/>
			<SharedStatsCard
				title="New This Month"
				:value="stats.new_this_month || 0"
				icon="mdi:account-plus"
				icon-color="#F59E0B"
				subtitle="Recent hires"
			/>
		</div>


		<!-- Employee Table -->
		<BusinessEmployeeTable
			:employees="items"
			:loading="isLoading"
			:total-items="total_data"
			:per-page="itemsPerPage"
			@add-employee="openAddDialog"
			@edit-employee="openEditDialog"
			@view-employee="openViewDialog"
			@delete-employee="handleDelete"
			@bulk-delete="handleBulkDelete"
			@bulk-update="handleBulkUpdate"
			@page-change="handlePageChange"
			@page-size-change="handleItemsPerPageChange"
			@sort="handleSort"
			@search="handleSearch"
		/>

		<!-- Add/Edit Dialog -->
		<Dialog
			v-model="showFormDialog"
			:title="editingEmployee ? 'Edit Member' : 'Add New Member'"
			maxWidth="900px"
			:show-button="false"
		>
			<template #content>
				<BusinessEmployeeForm v-if="showFormDialog" :employee="editingEmployee" @submit="handleFormSubmit" @cancel="closeFormDialog" />
			</template>
		</Dialog>

		<!-- View Dialog -->
		<Dialog v-model="showViewDialog" title="Member Details" maxWidth="700px" :show-button="false">
			<template #content>
				<div v-if="viewingEmployee" class="employee-details">
					<div class="detail-header">
						<div v-if="viewingEmployee.image_url" class="detail-avatar">
							<img :src="viewingEmployee.image_url" :alt="viewingEmployee.full_name" />
						</div>
						<div v-else class="detail-avatar avatar-placeholder">
							{{ getInitials(viewingEmployee.first_name, viewingEmployee.last_name) }}
						</div>
						<div class="detail-info">
							<h3>
								{{
									viewingEmployee.full_name ||
									`${viewingEmployee.first_name} ${viewingEmployee.last_name}`
								}}
							</h3>
							<p>{{ viewingEmployee.designation || viewingEmployee.role }}</p>
							<SharedStatusBadge
								:status="viewingEmployee.status?.toLowerCase() || 'default'"
								:label="viewingEmployee.status"
							/>
						</div>
					</div>

					<div class="detail-grid">
						<div class="detail-item">
							<span class="detail-label">User ID:</span>
							<span class="detail-value">{{ viewingEmployee.user_id }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Email:</span>
							<span class="detail-value">{{ viewingEmployee.email }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Mobile Number:</span>
							<span class="detail-value">{{ viewingEmployee.mobile_number || viewingEmployee.phone || '-' }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Date of Birth:</span>
							<span class="detail-value">{{ formatDate(viewingEmployee.dob) }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Aadhar Number:</span>
							<span class="detail-value">{{ viewingEmployee.aadhar_number || '-' }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">PAN Number:</span>
							<span class="detail-value">{{ viewingEmployee.pan_no || '-' }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Role:</span>
							<span class="detail-value">{{ viewingEmployee.role?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Status:</span>
							<span class="detail-value">{{ viewingEmployee.status }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Salary:</span>
							<span class="detail-value">{{ viewingEmployee.salary ? `₹${formatNumber(viewingEmployee.salary)}` : '-' }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Payment Type:</span>
							<span class="detail-value">{{ viewingEmployee.payment_type || '-' }}</span>
						</div>
						<div class="detail-item">
							<span class="detail-label">Joined:</span>
							<span class="detail-value">{{ formatDate(viewingEmployee.joined_at) }}</span>
						</div>
					</div>

					<div v-if="viewingEmployee.address?.length" class="detail-section">
						<h4>Address</h4>
						<div v-for="addr in viewingEmployee.address" :key="addr.id">
							<p>{{ addr.address_line_1 }}</p>
							<p v-if="addr.address_line2">{{ addr.address_line2 }}</p>
							<p v-if="addr.city || addr.state">
								{{ addr.city }}{{ addr.city && addr.state ? ', ' : '' }}{{ addr.state }} {{ addr.zip_code }}
							</p>
							<p v-if="addr.country">{{ addr.country }}</p>
						</div>
					</div>

					<div v-if="viewingEmployee.notes" class="detail-section">
						<h4>Notes</h4>
						<p>{{ viewingEmployee.notes }}</p>
					</div>

					<div class="detail-actions">
						<button @click="editFromView" class="btn btn-primary">
							<Icon name="mdi:pencil" />
							<span>Edit Member</span>
						</button>
						<button @click="handleDelete(viewingEmployee)" class="btn btn-danger">
							<Icon name="mdi:delete" />
							<span>Delete Member</span>
						</button>
					</div>
				</div>
			</template>
		</Dialog>

		<!-- Delete Confirmation Dialog -->
		<Dialog
			v-model="showDeleteDialog"
			title="Delete Member?"
			maxWidth="400px"
			buttonText="Delete"
			@confirm="confirmDelete"
		>
			<template #content>
				<div class="confirm-dialog">
					<Icon name="mdi:alert-circle-outline" class="confirm-icon" />
					<p>Are you sure you want to delete this member? This action cannot be undone.</p>
				</div>
			</template>
		</Dialog>

		<!-- Bulk Delete Confirmation Dialog -->
		<SharedConfirmDialog
			v-model="bulkDeleteDialog"
			title="Delete Members"
			:message="`Are you sure you want to delete ${bulkDeleteCount} members? This action cannot be undone.`"
			@confirm="confirmBulkDelete"
		/>
	</div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import BusinessEmployeeForm from '@/components/Business/Employee/EmployeeForm.vue'
import { useEmployees } from '~/composables/useEmployees'
import { useFilterStore } from '~/stores/filterStore'
import { useAuthStore } from '~/stores/auth'
import { toast } from 'vue3-toastify'
import { handleAxiosError } from '~/utils/ErrorHandle/error'

definePageMeta({
	title: 'Members',
	middleware: 'auth-role',
	layout: 'admin',
})

const { fetchEmployees, createEmployee, updateEmployee, deleteEmployee, bulkDelete, bulkUpdate } = useEmployees()
const filterStore = useFilterStore()

// State
const showFormDialog = ref(false)
const showViewDialog = ref(false)
const showDeleteDialog = ref(false)
const bulkDeleteDialog = ref(false)
const bulkDeleteEmps = ref([])
const bulkDeleteCount = ref(0)
const editingEmployee = ref(null)
const viewingEmployee = ref(null)
const deletingEmployee = ref(null)

const sort = ref({
	key: 'created_at',
	order: 'desc',
})

const loading = ref(false)
const employees = ref([])
const search = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const total_data = ref(0)
const nextCursor = ref(null)
const previousCursor = ref(null)
const cursorHistory = ref([null])
const stats = ref({
	total: 0,
	active: 0,
	inactive: 0,
	new_this_month: 0,
})
const pagination = ref({
	total: 0,
	total_pages: 1,
})

const items = computed(() => employees.value)
const isLoading = computed(() => loading.value)

const queryParams = computed(() => {
	const params = {
		page: currentPage.value,
		per_page: itemsPerPage.value,
		limit: itemsPerPage.value,
		is_paginate: true,
		search: search.value || undefined,
		sort_by: sort.value.order === 'desc' ? `-${sort.value.key}` : sort.value.key,
	}
	if (filterStore.startDate) {
		params.startDate = filterStore.startDate.toISOString()
	}
	if (filterStore.endDate) {
		params.endDate = filterStore.endDate.toISOString()
	}
	const currentCursor = cursorHistory.value[currentPage.value - 1] || null
	if (currentCursor) {
		params.cursor = currentCursor
	}
	return params
})

// Headers
const tableHeaders = [
	{ key: 'full_name', label: 'Name' },
	{ key: 'email', label: 'Email' },
	{ key: 'mobile_number', label: 'Mobile Number' },
	{ key: 'role', label: 'Role' },
	{ key: 'joined_at', label: 'Join Date' },
	{ key: 'salary', label: 'Salary' },
	{ key: 'status', label: 'Status' },
]

// Methods
const loadData = async () => {
	loading.value = true
	try {
		const response = await fetchEmployees(queryParams.value)
		
		if (response?.data?.detail?.status_code === 401) {
			const authStore = useAuthStore()
			authStore.doLogout()
			navigateTo('/login')
			return
		}

		const responseData = response?.data?.data || response?.data || response || {}
		const rawItems = responseData.items || (Array.isArray(responseData) ? responseData : [])
		employees.value = rawItems.map((emp, i) => ({
			id: emp.member_id || emp.id,
			full_name: emp.user?.full_name || `${emp.user?.first_name || ''} ${emp.user?.last_name || ''}`.trim(),
			first_name: emp.user?.first_name || '',
			last_name: emp.user?.last_name || '',
			email: emp.user?.username || '',
			mobile_number: emp.user?.mobile_number || emp.user?.phone || '',
			dob: emp.user?.dob || '',
			aadhar_number: emp.user?.aadhar_number || '',
			pan_no: emp.user?.pan_no || '',
			role: emp.role || '',
			salary: emp.salary || 0,
			payment_type: emp.payment_type || '',
			status: emp.status || 'Active',
			is_active: emp.status === 'Active' || emp.status === 'ACTIVE',
			joined_at: emp.joined_at || emp.created_at,
			created_at: emp.created_at,
			user_id: emp.user?.user_id || '',
			image_url: emp.user?.image_url || '',
			address: emp.user?.address || [],
			index: (currentPage.value - 1) * itemsPerPage.value + i + 1,
		}))

		const total = rawItems.length
		const hasMore = responseData.has_more ?? false
		nextCursor.value = responseData.next_cursor || null
		previousCursor.value = responseData.previous_cursor || null

		total_data.value = hasMore ? (currentPage.value * itemsPerPage.value + 1) : (currentPage.value - 1) * itemsPerPage.value + total
		pagination.value.total = total_data.value
		pagination.value.total_pages = hasMore ? currentPage.value + 1 : currentPage.value

		stats.value = {
			total: total_data.value,
			active: employees.value.filter(e => e.is_active).length,
			inactive: employees.value.filter(e => !e.is_active).length,
			new_this_month: employees.value.filter(e => {
				const d = new Date(e.joined_at)
				const now = new Date()
				return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
			}).length,
		}
	} catch (error) {
		console.error('Failed to load employees:', error)
		handleAxiosError(error?.response?.data?.status_code, error?.response?.data?.message, toast)
	} finally {
		loading.value = false
	}
}

const fetchData = loadData

watch([() => filterStore.startDate, () => filterStore.endDate, search], () => {
	currentPage.value = 1
	cursorHistory.value = [null]
	loadData()
})

onMounted(loadData)

const handlePageChange = (newPage) => {
	if (newPage > currentPage.value && nextCursor.value) {
		cursorHistory.value[newPage - 1] = nextCursor.value
	}
	currentPage.value = newPage
	loadData()
}

const handleItemsPerPageChange = (newItemsPerPage) => {
	itemsPerPage.value = newItemsPerPage
	currentPage.value = 1
	cursorHistory.value = [null]
	loadData()
}

const handleSearch = (searchKeyword) => {
	search.value = searchKeyword
	currentPage.value = 1
	cursorHistory.value = [null]
}

const openAddDialog = () => {
	editingEmployee.value = null
	showFormDialog.value = true
}

const openEditDialog = (employee) => {
	editingEmployee.value = employee
	showFormDialog.value = true
}

const openViewDialog = (employee) => {
	viewingEmployee.value = employee
	showViewDialog.value = true
}

const closeFormDialog = () => {
	showFormDialog.value = false
	editingEmployee.value = null
}

const handleFormSubmit = async () => {
	closeFormDialog()
	await fetchData()
}

const handleDelete = (employee) => {
	deletingEmployee.value = employee
	showDeleteDialog.value = true
}

const confirmDelete = async () => {
	if (deletingEmployee.value) {
		try {
			await deleteEmployee(deletingEmployee.value.id)
			showDeleteDialog.value = false
			showViewDialog.value = false
			deletingEmployee.value = null
			await fetchData()
		} catch (error) {
			const { data } = error.response
			handleAxiosError(data.status_code, data.message, toast)
		}
	}
}

const handleBulkDelete = (emps) => {
	bulkDeleteEmps.value = emps
	bulkDeleteCount.value = emps.length
	bulkDeleteDialog.value = true
}

const confirmBulkDelete = async () => {
	const emps = bulkDeleteEmps.value
	if (!emps || !emps.length) return
	const employeeIds = emps.map((emp) => emp.id)
	try {
		await bulkDelete(employeeIds)
		toast.success(`${employeeIds.length} members deleted`)
		bulkDeleteDialog.value = false
		await fetchData()
	} catch (error) {
		toast.error('Failed to delete members')
	}
}

const handleBulkUpdate = async ({ employeeIds, updates }) => {
	try {
		await bulkUpdate(employeeIds, updates)
		toast.success(`${employeeIds.length} members updated`)
		await loadData()
	} catch (error) {
		toast.error('Failed to update members')
	}
}

const editFromView = () => {
	editingEmployee.value = viewingEmployee.value
	showViewDialog.value = false
	showFormDialog.value = true
}

// Table event handlers
const handleSort = ({ key, order }) => {
	sort.value.key = key
	sort.value.order = order
	currentPage.value = 1
	cursorHistory.value = [null]
	loadData()
}

// Utility functions
const getInitials = (firstName, lastName) => {
	const first = firstName ? firstName.charAt(0) : ''
	const last = lastName ? lastName.charAt(0) : ''
	return `${first}${last}`.toUpperCase()
}

const formatDate = (dateString) => {
	if (!dateString) return '-'
	const date = new Date(dateString)
	return date.toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	})
}

const formatNumber = (value) => {
	if (!value) return '0'
	return new Intl.NumberFormat('en-US', {
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	}).format(value)
}
</script>

<style scoped>
.employees-page {
	padding: 2rem;
	max-width: 1600px;
	margin: 0 auto;
}

.page-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	margin-bottom: 2rem;
	gap: 2rem;
}

.header-content {
	flex: 1;
}

.page-title {
	font-size: 2rem;
	font-weight: 700;
	color: rgb(var(--color-text));
	margin: 0 0 0.5rem 0;
}

.page-subtitle {
	font-size: 1rem;
	color: rgb(var(--color-text) / 0.6);
	margin: 0;
}

.header-actions {
	display: flex;
	gap: 1rem;
	flex-wrap: wrap;
}

.stats-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
	gap: 1.5rem;
	margin-bottom: 2rem;
}

.filters-card {
	margin-bottom: 2rem;
}

.filters-container {
	padding: 1rem;
}

.filter-row {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
	gap: 1rem;
	align-items: end;
}

.clear-btn {
	height: fit-content;
}

.btn {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.75rem 1.25rem;
	border: none;
	border-radius: 0.5rem;
	font-weight: 500;
	font-size: 0.9375rem;
	cursor: pointer;
	transition: all 0.3s ease;
}

.btn-primary {
	background-color: rgb(var(--color-primary));
	color: white;
}

.btn-secondary {
	background-color: rgb(var(--color-secondary));
	color: rgb(var(--color-text));
	border: 1px solid rgb(var(--color-border));
}

.btn-danger {
	background-color: #ef4444;
	color: white;
}

.btn:hover:not(:disabled) {
	transform: translateY(-2px);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}

.dialog-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 2rem;
}

.dialog-header h2 {
	margin: 0;
	font-size: 1.5rem;
	color: rgb(var(--color-text));
}

.btn-close {
	padding: 0.5rem;
	background: transparent;
	border: none;
	cursor: pointer;
	border-radius: 0.375rem;
	transition: background-color 0.3s ease;
}

.btn-close:hover {
	background-color: rgba(var(--color-text) / 0.1);
}

.employee-details {
	display: flex;
	flex-direction: column;
	gap: 2rem;
}

.detail-header {
	display: flex;
	align-items: center;
	gap: 1.5rem;
	padding-bottom: 2rem;
	border-bottom: 1px solid rgb(var(--color-border));
}

.detail-avatar {
	width: 80px;
	height: 80px;
	border-radius: 50%;
	overflow: hidden;
}

.detail-avatar img {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.avatar-placeholder {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, rgb(var(--color-primary)), rgb(var(--color-accent)));
	color: white;
	font-weight: 700;
	font-size: 1.5rem;
}

.detail-info h3 {
	margin: 0 0 0.5rem 0;
	font-size: 1.5rem;
	color: rgb(var(--color-text));
}

.detail-info p {
	margin: 0 0 0.75rem 0;
	color: rgb(var(--color-text) / 0.7);
}

.detail-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
	gap: 1.5rem;
}

.detail-item {
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
}

.detail-label {
	font-size: 0.875rem;
	font-weight: 500;
	color: rgb(var(--color-text) / 0.6);
}

.detail-value {
	font-size: 1rem;
	color: rgb(var(--color-text));
	font-weight: 500;
}

.detail-section {
	padding-top: 1.5rem;
	border-top: 1px solid rgb(var(--color-border));
}

.detail-section h4 {
	margin: 0 0 1rem 0;
	font-size: 1.125rem;
	color: rgb(var(--color-text));
}

.detail-section p {
	margin: 0.5rem 0;
	color: rgb(var(--color-text) / 0.8);
	line-height: 1.6;
}

.detail-actions {
	display: flex;
	gap: 1rem;
	padding-top: 1.5rem;
	border-top: 1px solid rgb(var(--color-border));
}

.confirm-dialog {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 1rem;
	text-align: center;
	padding: 2rem;
}

.confirm-icon {
	font-size: 4rem;
	color: #ef4444;
}

.confirm-dialog h3 {
	margin: 0;
	font-size: 1.5rem;
	color: rgb(var(--color-text));
}

.confirm-dialog p {
	margin: 0;
	color: rgb(var(--color-text) / 0.7);
}

.confirm-actions {
	display: flex;
	gap: 1rem;
	margin-top: 1rem;
}

.spin {
	animation: spin 1s linear infinite;
}

@keyframes spin {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}

@media (max-width: 768px) {
	.employees-page {
		padding: 1rem;
	}

	.page-header {
		flex-direction: column;
	}

	.header-actions {
		width: 100%;
	}

	.stats-grid {
		grid-template-columns: 1fr;
	}

	.filter-row {
		grid-template-columns: 1fr;
	}

	.detail-header {
		flex-direction: column;
		text-align: center;
	}

	.detail-grid {
		grid-template-columns: 1fr;
	}

	.detail-actions {
		flex-direction: column;
	}

	.confirm-actions {
		flex-direction: column-reverse;
		width: 100%;
	}

	.btn {
		width: 100%;
		justify-content: center;
	}
}
</style>
