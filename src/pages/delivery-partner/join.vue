<template>
	<div class="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
		<div class="max-w-4xl mx-auto">
			<!-- Top Brand Navigation -->
			<div class="flex items-center justify-between mb-8">
				<NuxtLink to="/" class="flex items-center gap-2 text-primary font-black text-xl tracking-tight">
					<span>⚡</span>
					<span>Quick Commerce Express</span>
				</NuxtLink>
				<NuxtLink to="/login" class="text-xs font-bold text-gray-600 hover:text-gray-900 flex items-center gap-1">
					<span>Store Staff Login</span>
					<Icon name="mdi:arrow-right" class="w-4 h-4" />
				</NuxtLink>
			</div>

			<!-- Success Confirmation State -->
			<div v-if="submitted" class="bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-emerald-100 text-center animate-fade-in">
				<div class="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-4xl mx-auto mb-5 shadow-sm">
					✓
				</div>
				<h2 class="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">Application Submitted!</h2>
				<p class="text-sm text-gray-600 max-w-md mx-auto mb-6">
					Welcome aboard, <strong class="text-gray-900">{{ form.name }}</strong>! Your application to become a delivery partner has been received by our dark store hub team.
				</p>

				<div class="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl max-w-md mx-auto mb-6 text-left text-xs space-y-2">
					<div class="flex justify-between">
						<span class="text-gray-500">Application ID:</span>
						<span class="font-mono font-bold text-emerald-800">{{ applicationResult?.application_id || 'rdr_pending' }}</span>
					</div>
					<div class="flex justify-between">
						<span class="text-gray-500">Registered Phone:</span>
						<span class="font-bold text-gray-800">{{ form.phone }}</span>
					</div>
					<div class="flex justify-between">
						<span class="text-gray-500">Assigned Hub:</span>
						<span class="font-bold text-gray-800">{{ form.preferred_zone || 'Bandra West 3km Dark Store' }}</span>
					</div>
					<div class="flex justify-between">
						<span class="text-gray-500">KYC Status:</span>
						<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold uppercase text-[10px]">
							Under Review (Pending Approval)
						</span>
					</div>
				</div>

				<div class="space-y-3 max-w-md mx-auto">
					<p class="text-xs text-gray-500">
						Our Dark Store Fleet Coordinator will verify your driving license and contact you within 2–4 hours for kit pickup and first dispatch activation.
					</p>
					<div class="pt-2 flex justify-center gap-3">
						<NuxtLink
							to="/"
							class="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition shadow-sm"
						>
							Back to Homepage
						</NuxtLink>
					</div>
				</div>
			</div>

			<!-- Application Form Layout -->
			<div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				<!-- Left Perks Column -->
				<div class="lg:col-span-5 space-y-6">
					<div>
						<span class="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black uppercase rounded-full tracking-wider inline-flex items-center gap-1 mb-3">
							<span>🛵</span> Fast Onboarding
						</span>
						<h1 class="text-3xl sm:text-4xl font-black text-gray-900 leading-tight">
							Deliver Fast.<br />Earn Daily.
						</h1>
						<p class="text-sm text-gray-600 mt-2">
							Join our 10–15 minute hyperlocal delivery fleet. Short 3km trips, zero highway hassle, and competitive weekly payouts.
						</p>
					</div>

					<!-- Feature Pills -->
					<div class="space-y-3">
						<div class="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-sm flex items-start gap-3.5">
							<div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg flex-shrink-0">
								📍
							</div>
							<div>
								<h3 class="text-xs font-bold text-gray-900">Hyperlocal 3km Radius</h3>
								<p class="text-[11px] text-gray-500 mt-0.5">Stay close to your neighborhood dark store. Fast short drops within 10–15 mins.</p>
							</div>
						</div>

						<div class="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-sm flex items-start gap-3.5">
							<div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg flex-shrink-0">
								💰
							</div>
							<div>
								<h3 class="text-xs font-bold text-gray-900">Guaranteed Minimums + Tips</h3>
								<p class="text-[11px] text-gray-500 mt-0.5">Per-drop fees, peak hour surge multipliers, and 100% of customer tips straight to your bank.</p>
							</div>
						</div>

						<div class="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-sm flex items-start gap-3.5">
							<div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg flex-shrink-0">
								⚡
							</div>
							<div>
								<h3 class="text-xs font-bold text-gray-900">EV Green Fleet Bonus</h3>
								<p class="text-[11px] text-gray-500 mt-0.5">Special incentives and dark store battery swapping support for electric 2-wheelers.</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Right Application Form -->
				<div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-gray-200/80">
					<h2 class="text-xl font-bold text-gray-900 mb-1">Delivery Partner Application</h2>
					<p class="text-xs text-gray-500 mb-5">Fill in your information to start delivering with our local store fleet.</p>

					<form @submit.prevent="handleSubmit" class="space-y-4">
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Full Legal Name *</label>
								<v-text-field
									v-model="form.name"
									placeholder="e.g. Ramesh Patel"
									variant="outlined"
									density="compact"
									hide-details
									required
								/>
							</div>
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Mobile Contact Phone *</label>
								<v-text-field
									v-model="form.phone"
									placeholder="e.g. +91 98201 23456"
									variant="outlined"
									density="compact"
									hide-details
									required
								/>
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
								<v-text-field
									v-model="form.email"
									placeholder="rider@example.com"
									variant="outlined"
									density="compact"
									hide-details
								/>
							</div>
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Preferred Hub / Operating Zone</label>
								<select
									v-model="form.preferred_zone"
									class="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
								>
									<option value="Bandra West 3km Hub">Bandra West 3km Dark Store Hub</option>
									<option value="Andheri East 3km Hub">Andheri East 3km Dark Store Hub</option>
									<option value="Kurla West Central Hub">Kurla West Central Hub</option>
									<option value="South Mumbai Express Store">South Mumbai Express Store</option>
								</select>
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Vehicle Type *</label>
								<select
									v-model="form.vehicle_type"
									class="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
								>
									<option value="⚡ Electric Scooter (Green Fleet)">⚡ Electric Scooter (EV)</option>
									<option value="🛵 Petrol Motorcycle / Bike">🛵 Petrol Motorcycle / Bike</option>
									<option value="🚴 Bicycle / E-Cycle">🚴 Bicycle / E-Cycle</option>
								</select>
							</div>
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Vehicle Registration Plate *</label>
								<v-text-field
									v-model="form.vehicle_number"
									placeholder="e.g. MH-02-EQ-4412"
									variant="outlined"
									density="compact"
									hide-details
									required
								/>
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Driving License (DL) Number</label>
								<v-text-field
									v-model="form.driving_license"
									placeholder="e.g. DL-042021009988"
									variant="outlined"
									density="compact"
									hide-details
								/>
							</div>
							<div>
								<label class="block text-xs font-bold text-gray-700 mb-1">Aadhaar Card / ID Number</label>
								<v-text-field
									v-model="form.aadhar_number"
									placeholder="e.g. 1234-5678-9012"
									variant="outlined"
									density="compact"
									hide-details
								/>
							</div>
						</div>

						<div class="pt-2">
							<button
								type="submit"
								:disabled="isSubmitting"
								class="w-full py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
							>
								<v-progress-circular v-if="isSubmitting" indeterminate color="white" size="16" />
								<span>{{ isSubmitting ? 'Submitting Application...' : 'Submit Delivery Partner Application' }}</span>
							</button>
						</div>

						<p class="text-[11px] text-gray-400 text-center pt-2">
							By submitting, you agree to our Fleet Partner Guidelines and confirm that vehicle and license records provided are accurate.
						</p>
					</form>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref } from 'vue'
import { toast } from 'vue3-toastify'
import { useRiders } from '~/composables/useRiders'

definePageMeta({
	title: 'Join as Delivery Partner',
	description: 'Become a rapid 10-15 min quick commerce delivery rider',
	layout: 'default',
})

const { applyPublicDeliveryPartner } = useRiders()

const isSubmitting = ref(false)
const submitted = ref(false)
const applicationResult = ref(null)

const form = ref({
	name: '',
	phone: '',
	email: '',
	vehicle_type: '⚡ Electric Scooter (Green Fleet)',
	vehicle_number: '',
	driving_license: '',
	aadhar_number: '',
	preferred_zone: 'Bandra West 3km Hub',
})

const handleSubmit = async () => {
	if (!form.value.name || !form.value.phone || !form.value.vehicle_number) {
		toast.error('Please fill in required fields: Name, Phone, and Number Plate')
		return
	}

	isSubmitting.value = true
	try {
		const res = await applyPublicDeliveryPartner(form.value)
		applicationResult.value = res?.data || {}
		submitted.value = true
		toast.success('Delivery partner application submitted successfully!')
	} catch (err) {
		console.error('Application error:', err)
		const msg = err?.response?._data?.detail || 'Failed to submit application'
		toast.error(msg)
	} finally {
		isSubmitting.value = false
	}
}
</script>
